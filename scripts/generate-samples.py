"""Generate small, inspectable demonstration releases using only the standard library."""
from pathlib import Path
import json, struct, zipfile, math

ROOT = Path(__file__).resolve().parents[1] / "assets" / "files"

def pdf(pages, target):
    objects = [b"", b"", b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"]
    def literal(s):
        s = s.replace("–", "-").replace("×", "x")
        return s.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)").encode("ascii", "replace")
    page_ids = []
    for page in pages:
        page_id = len(objects) + 1
        stream_id = page_id + 1
        page_ids.append(page_id)
        objects.append(f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents {stream_id} 0 R >>".encode())
        stream = b"0.10 0.22 0.18 rg\nBT /F1 24 Tf 42 790 Td (" + literal(page["title"]) + b") Tj ET\n"
        stream += b"0.30 0.40 0.36 rg\nBT /F1 11 Tf 42 764 Td (" + literal(page["subtitle"]) + b") Tj ET\n"
        stream += b"0.12 0.15 0.17 rg\nBT /F1 11 Tf 42 727 Td 17 TL\n"
        for line in page["lines"]:
            stream += b"(" + literal(line) + b") Tj T*\n"
        stream += b"ET\n"
        objects.append(f"<< /Length {len(stream)} >>\nstream\n".encode() + stream + b"endstream")
    objects[0] = b"<< /Type /Catalog /Pages 2 0 R >>"
    objects[1] = ("<< /Type /Pages /Count %d /Kids [%s] >>" % (len(page_ids), " ".join(f"{i} 0 R" for i in page_ids))).encode()
    out = bytearray(b"%PDF-1.4\n")
    offsets = [0]
    for i, obj in enumerate(objects, 1):
        offsets.append(len(out)); out.extend(f"{i} 0 obj\n".encode() + obj + b"\nendobj\n")
    xref = len(out); out.extend(f"xref\n0 {len(offsets)}\n0000000000 65535 f \n".encode())
    for offset in offsets[1:]: out.extend(f"{offset:010d} 00000 n \n".encode())
    out.extend(f"trailer\n<< /Size {len(offsets)} /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode())
    (ROOT / target).write_bytes(out)

docs = json.loads((ROOT / "documents.json").read_text(encoding="utf-8"))
pdf(docs["cv"], "sample-cv.pdf")
pdf(docs["pinout"], "pinout-guide.pdf")

# LED indicator board: J1.1 -> R1 -> D1 anode, D1 cathode -> J1.2.
pads = [(5, 5), (5, 10), (11, 5), (17, 5), (23, 5), (23, 10)]
def coord(x, y): return f"X{round(x*1000000):010d}Y{round(y*1000000):010d}"
header = "%FSLAX46Y46*%\n%MOMM*%\n%ADD10C,0.250*%\n%ADD11C,1.800*%\nG01*\n"
top = header + "D11*\n" + "".join(coord(x,y)+"D03*\n" for x,y in pads)
top += "D10*\n"
for path in [[(5,5),(11,5)],[(17,5),(23,5)],[(23,10),(19,14),(9,14),(5,10)]]:
    top += coord(*path[0])+"D02*\n"+"".join(coord(*p)+"D01*\n" for p in path[1:])
top += "M02*\n"
mask = header + "D11*\n" + "".join(coord(x,y)+"D03*\n" for x,y in pads) + "M02*\n"
outline = header + "D10*\n" + coord(0,0)+"D02*\n"+"".join(coord(*p)+"D01*\n" for p in [(30,0),(30,20),(0,20),(0,0)])+"M02*\n"
drill = "M48\nMETRIC,TZ\nT01C0.900\n%\nT01\n" + "".join(f"X{x:.3f}Y{y:.3f}\n" for x,y in pads)+"M30\n"
with zipfile.ZipFile(ROOT / "pcb-review.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for name, content in {"indicator-F_Cu.gbr":top,"indicator-F_Mask.gbr":mask,"indicator-B_Mask.gbr":mask,
      "indicator-Edge_Cuts.gbr":outline,"indicator-PTH.drl":drill,
      "BOM.csv":"Reference,Value,Package,Qty\nJ1,2-pin terminal,5mm pitch THT,1\nR1,330R,Axial THT,1\nD1,Red LED,5mm THT,1\n",
      "README.txt":"Illustrative 30 x 20 mm single-sided LED board. J1.1 = +5V, J1.2 = GND.\nR1 = 330 ohm. Check footprint dimensions, polarity, mask expansion and DRC before fabrication.\n",
      "schematic.svg":(ROOT/"indicator-schematic.svg").read_text(encoding="utf-8")}.items(): z.writestr(name,content)

# Rectangular mounting sample with two through slots and a raised central rib.
xs=[0,5,8,22,25,30]; ys=[0,4,8,12,16,20]; zs=[0,3,7]
cells=set()
for i in range(len(xs)-1):
    for j in range(len(ys)-1):
        if i in (1,3) and j==2: continue
        cells.add((i,j,0))
        if i==2 and j in (1,2,3): cells.add((i,j,1))
faces=[]
for i,j,k in sorted(cells):
    a,b=xs[i:i+2]; c,d=ys[j:j+2]; e,f=zs[k:k+2]
    sides=[((-1,0,0),[(a,c,e),(a,c,f),(a,d,f),(a,d,e)]),
           ((1,0,0),[(b,c,e),(b,d,e),(b,d,f),(b,c,f)]),
           ((0,-1,0),[(a,c,e),(b,c,e),(b,c,f),(a,c,f)]),
           ((0,1,0),[(a,d,e),(a,d,f),(b,d,f),(b,d,e)]),
           ((0,0,-1),[(a,c,e),(a,d,e),(b,d,e),(b,c,e)]),
           ((0,0,1),[(a,c,f),(b,c,f),(b,d,f),(a,d,f)])]
    for (di,dj,dk), face in sides:
        if (i+di,j+dj,k+dk) not in cells: faces.append(face)
def normal(a,b,c):
    u=[b[i]-a[i] for i in range(3)]; v=[c[i]-a[i] for i in range(3)]
    n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
    l=math.sqrt(sum(x*x for x in n)); return [x/l for x in n]
stl=["solid mount"]
for face in faces:
    for tri in [(face[0],face[1],face[2]),(face[0],face[2],face[3])]:
        stl.append("facet normal "+" ".join(map(str,normal(*tri)))+"\nouter loop")
        stl.extend("vertex "+" ".join(map(str,v)) for v in tri)
        stl.append("endloop\nendfacet")
stl.append("endsolid mount"); (ROOT/"mount.stl").write_text("\n".join(stl)+"\n",encoding="ascii")
entities=[]
def add(s):
    entities.append(s); return "#"+str(len(entities))
face_refs=[]
point_refs={}
def point(pt):
    if pt not in point_refs:
        point_refs[pt]=add("CARTESIAN_POINT('',("+",".join(f"{v:.1f}" for v in pt)+"))")
    return point_refs[pt]
for face in faces:
    pts=[point(pt) for pt in face]
    loop=add("POLY_LOOP('',("+",".join(pts)+"))")
    bound=add(f"FACE_OUTER_BOUND('',{loop},.T.)")
    face_refs.append(add(f"FACE('',({bound}))"))
shell=add("CLOSED_SHELL('',("+",".join(face_refs)+"))")
brep=add(f"FACETED_BREP('Mount sample',{shell})")
origin=point((0,0,0))
axis=add(f"AXIS2_PLACEMENT_3D('',{origin},$,$)")
length=add("(LENGTH_UNIT() NAMED_UNIT(*) SI_UNIT(.MILLI.,.METRE.))")
angle=add("(NAMED_UNIT(*) PLANE_ANGLE_UNIT() SI_UNIT($,.RADIAN.))")
solid_angle=add("(NAMED_UNIT(*) SOLID_ANGLE_UNIT() SI_UNIT($,.STERADIAN.))")
uncertainty=add(f"UNCERTAINTY_MEASURE_WITH_UNIT(LENGTH_MEASURE(1.E-7),{length},'distance_accuracy_value','')")
context=add(f"(GEOMETRIC_REPRESENTATION_CONTEXT(3) GLOBAL_UNCERTAINTY_ASSIGNED_CONTEXT(({uncertainty})) GLOBAL_UNIT_ASSIGNED_CONTEXT(({length},{angle},{solid_angle})) REPRESENTATION_CONTEXT('',''))")
representation=add(f"FACETED_BREP_SHAPE_REPRESENTATION('',({axis},{brep}),{context})")
app=add("APPLICATION_CONTEXT('configuration controlled 3d designs of mechanical parts and assemblies')")
add(f"APPLICATION_PROTOCOL_DEFINITION('international standard','config_control_design',1994,{app})")
product_context=add(f"PRODUCT_CONTEXT('',{app},'mechanical')")
product=add(f"PRODUCT('Mount','Mount','',({product_context}))")
formation=add(f"PRODUCT_DEFINITION_FORMATION_WITH_SPECIFIED_SOURCE('','',{product},.NOT_KNOWN.)")
definition_context=add(f"PRODUCT_DEFINITION_CONTEXT('part definition',{app},'design')")
definition=add(f"PRODUCT_DEFINITION('design','',{formation},{definition_context})")
shape=add(f"PRODUCT_DEFINITION_SHAPE('','',{definition})")
add(f"SHAPE_DEFINITION_REPRESENTATION({shape},{representation})")
step="ISO-10303-21;\nHEADER;\nFILE_DESCRIPTION(('Faceted mount sample'),'2;1');\nFILE_NAME('mount.step','2026-01-01T00:00:00',('Workshop'),('Workshop'),'generator','generator','');\nFILE_SCHEMA(('CONFIG_CONTROL_DESIGN'));\nENDSEC;\nDATA;\n"
step+="\n".join(f"#{i}={e};" for i,e in enumerate(entities,1))+"\nENDSEC;\nEND-ISO-10303-21;\n"
(ROOT/"mount.step").write_text(step,encoding="ascii")
