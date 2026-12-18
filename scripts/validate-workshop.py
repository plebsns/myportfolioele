from pathlib import Path
from collections import Counter
from zipfile import ZipFile
import csv, math
root=Path(__file__).resolve().parents[1]/"assets"/"files"
lines=(root/"mount.stl").read_text(encoding="ascii").splitlines()
assert lines[0].startswith("solid ") and lines[-1].startswith("endsolid ")
triangles=[]
for i,line in enumerate(lines):
    if line.startswith("facet normal"):
        normal=list(map(float,line.split()[2:]))
        vertices=[tuple(map(float,lines[i+j].split()[1:])) for j in (2,3,4)]
        assert lines[i+1]=="outer loop" and lines[i+5]=="endloop" and lines[i+6]=="endfacet"
        a,b,c=vertices
        u=[b[k]-a[k] for k in range(3)];v=[c[k]-a[k] for k in range(3)]
        cross=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
        assert sum(cross[k]*normal[k] for k in range(3))>0
        triangles.append(vertices)
edges=Counter(tuple(sorted((t[i],t[(i+1)%3]))) for t in triangles for i in range(3))
assert triangles and all(n==2 for n in edges.values()), "Mesh must be closed and manifold"
assert all(max(v[k] for t in triangles for v in t)>0 for k in range(3))
for name in ("rover-firmware.zip","pcb-review.zip"):
    with ZipFile(root/name) as z: assert z.testzip() is None
with ZipFile(root/"rover-firmware.zip") as z:
    assert set(z.namelist())=={"RoverBench/RoverBench.ino","RoverBench/control.cpp","RoverBench/control.h"}
for name in ("rover-pinout.csv","schematic-checklist.csv","PRJ-001-bom.csv"):
    with (root/name).open(encoding="utf-8") as f: assert len(list(csv.reader(f)))>2
print(f"Validated {len(triangles)} closed mesh triangles, archives and CSV files.")
