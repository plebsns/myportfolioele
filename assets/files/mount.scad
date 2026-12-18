// Slotted bench mount, millimeters. Default dimensions match mount.stl.
width=30;
depth=20;
base_thickness=3;
rib_height=4;
slot_width=3;
slot_length=4;
edge_margin=5;
rib_width=14;
rib_depth=12;
assert(width > 2*(edge_margin+slot_width), "Slots must not overlap");
assert(depth > slot_length && rib_depth <= depth, "Check depth");
assert(rib_width <= width && base_thickness > 0 && rib_height > 0, "Check rib dimensions");
difference() {
  union() {
    cube([width,depth,base_thickness]);
    translate([(width-rib_width)/2,(depth-rib_depth)/2,base_thickness])
      cube([rib_width,rib_depth,rib_height]);
  }
  for(x=[edge_margin,width-edge_margin-slot_width])
    translate([x,(depth-slot_length)/2,-0.1])
      cube([slot_width,slot_length,base_thickness+0.2]);
}
