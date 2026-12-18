// Parametric fit coupon. Measure printed bores before selecting an insert fit.
// Units are millimeters. Adjust for printer and insert manufacturer guidance.
hole_d = 3.2;
thickness = 4;
spacing = 10;
clearances = [0, 0.1, 0.2, 0.3, 0.4];
$fn = 64;
difference() {
  cube([spacing * (len(clearances) + 1), 16, thickness]);
  for (i = [0 : len(clearances)-1])
    translate([spacing*(i+1), 8, -0.1])
      cylinder(h=thickness+0.2, d=hole_d+clearances[i]);
}
