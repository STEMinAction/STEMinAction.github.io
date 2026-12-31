// STEMinAction — AP Physics 1 Complete Practice Bank (800 Problems: 100 per Unit across Units 1–8)
// Aligns with 2025–2026 College Board CED: Conceptual, Numerical, Symbolic Scaling, Graph/Table, & AP Style/Lab
(() => {
  const PB = window.STEM_PRACTICE_BANK;
  if (!PB) return;
  const { buildUnitDeck } = PB;
  const G = 10; // AP Physics 1 standard exam approximation g = 10 m/s^2 (clearly stated in prompts)

  // Helper to cycle through parameter arrays deterministically across rounds
  function pickAt(arr, idx) {
    return arr[idx % arr.length];
  }
  function diffByRound(r) {
    return r % 3 === 0 ? "easy" : r % 3 === 1 ? "medium" : "hard";
  }

  // =========================================================================
  // UNIT 1: KINEMATICS (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "unit-1-kinematics",
    { title: "Unit 1: Kinematics (1D, 2D Projectiles, Graphs & Relative Motion)", course: "AP Physics 1", prefix: "P1-U1" },
    [
      { type: "Conceptual", topic: "Velocity vs. Acceleration", diff: "easy",
        prompt: "A ball is tossed straight upward into the air (neglecting air resistance). At the very highest point of its flight, what are its vertical velocity and acceleration?",
        ans: "v = 0 m/s, a = 10 m/s² downward",
        wrong: ["v = 0 m/s, a = 0 m/s²", "v = 10 m/s upward, a = 0 m/s²", "v = 0 m/s, a = 10 m/s² upward"],
        explanation: "At the peak, velocity momentarily passes through zero, but Earth's gravitational acceleration remains a constant 10 m/s² downward the entire flight." },
      { type: "Conceptual", topic: "Speeding Up vs. Slowing Down", diff: "easy",
        prompt: "A car moves along the −x axis with velocity v = −12 m/s and acceleration a = −3 m/s². How is the car's speed changing?",
        ans: "Speeding up in the negative direction (v and a share the same sign)",
        wrong: ["Slowing down because acceleration is negative", "Moving at constant speed", "Turning around immediately"],
        explanation: "Negative acceleration only means slowing down when velocity is positive! When v and a have the SAME sign (both negative), speed increases." },
      { type: "Conceptual", topic: "Projectile Independence", diff: "easy",
        prompt: "Ball A is dropped from rest from height H at the exact instant Ball B is launched horizontally at 25 m/s from the same height H (neglect air resistance). Which hits the flat ground first?",
        ans: "Both hit the ground at the exact same instant",
        wrong: ["Ball A hits first because its path is shorter", "Ball B hits first because it has greater speed", "Cannot tell without knowing their masses"],
        explanation: "Horizontal and vertical motions are independent. Both balls have v₀y = 0 and fall the same vertical distance H under g, so t = √(2H/g) is identical." },
      { type: "Conceptual", topic: "Projectile Peak Velocity", diff: "medium",
        prompt: "A soccer ball is kicked at 20 m/s at 30° above level ground. Neglecting air resistance, what is its speed at the highest point of its trajectory?",
        ans: "20 cos(30°) ≈ 17.3 m/s (horizontal component stays constant)",
        wrong: ["0 m/s", "20 sin(30°) = 10 m/s", "20 m/s"],
        explanation: "At the apex v_y = 0, but with zero horizontal acceleration a_x = 0, the ball still moves horizontally at v_x = v₀ cos(30°) ≈ 17.3 m/s." },
      { type: "Graph/Table", topic: "v–t Graph Area & Direction", diff: "medium",
        prompt: "On a velocity-versus-time (v–t) graph, the curve starts at +8 m/s at t = 0 and crosses the time axis cleanly to −8 m/s at t = 4 s in a straight line. What is the object's net displacement from t = 0 to t = 4 s?",
        ans: "0 m (positive area from 0–2 s cancels equal negative area from 2–4 s)",
        wrong: ["16 m", "32 m", "−16 m"],
        explanation: "Displacement equals signed area under v–t: +½(2)(8) = +8 m for 0–2 s and −½(2)(8) = −8 m for 2–4 s, summing to 0 m (total distance is 16 m)." },
      { type: "Graph/Table", topic: "x–t Graph Concavity", diff: "medium",
        prompt: "A position-versus-time (x–t) graph is a downward-opening parabola (concave down) that is still rising from t = 0 to t = 3 s. What are the signs of velocity and acceleration?",
        ans: "Velocity is positive (rising slope), acceleration is negative (concave down)",
        wrong: ["Velocity is negative, acceleration is negative", "Velocity is positive, acceleration is positive", "Velocity is zero, acceleration is negative"],
        explanation: "Slope of x–t gives velocity (positive while rising), and concavity of x–t gives acceleration (concave down means slope is decreasing → a < 0)." },
      { type: "Graph/Table", topic: "a–t Graph Area", diff: "medium",
        prompt: "What physical quantity is represented by the area under an acceleration-versus-time (a–t) graph between t₁ and t₂?",
        ans: "The change in velocity Δv = v(t₂) − v(t₁)",
        wrong: ["The displacement Δx", "The final velocity v(t₂) regardless of v(t₁)", "The average jerk"],
        explanation: "Since a = dv/dt, integrating acceleration over time yields change in velocity Δv (you must add v₀ to get final velocity v)." },
      { type: "AP Style/Lab", topic: "Experimental Design — Linearizing Ramp Data", diff: "medium",
        prompt: "AP Style (2023 Q2): A student releases a cart from rest down a ramp and measures distance d and time t. To produce a straight line whose slope yields acceleration a, which quantities should be graphed?",
        ans: "Plot d on the vertical axis vs. t² on the horizontal axis (slope = ½a)",
        wrong: ["Plot d vs. t (slope = a)", "Plot d² vs. t (slope = 2a)", "Plot 1/d vs. t² (slope = a)"],
        explanation: "From d = ½at², plotting d vs. t² is linear with slope m = ½a, so the experimental acceleration is a = 2 × slope." },
      { type: "AP Style/Lab", topic: "Experimental Error — Photogate Timing", diff: "hard",
        prompt: "AP Lab Analysis: A student drops a ball from rest to measure g using d = ½gt², but accidentally gives the ball a small downward push at release (v₀ > 0). How does their calculated value of g compare to 9.8 m/s²?",
        ans: "Too large — the ball reaches the floor in less time t, making 2d/t² overestimate g",
        wrong: ["Too small — extra speed makes t larger", "Unaffected — g is constant", "Too small — v₀ subtracts from g"],
        explanation: "An initial downward push reduces fall time t. Plugging a smaller t into g_calc = 2d/t² produces an artificially HIGH value of g." },
      { type: "AP Style/Lab", topic: "Paragraph Argument — Complementary Launch Angles", diff: "hard",
        prompt: "AP QQT: Two projectiles are launched from level ground at the same speed v₀, one at 30° and one at 60° (no air drag). Which statement is strictly true?",
        ans: "They have the exact same horizontal range, but the 60° launch stays in the air longer and reaches a higher peak",
        wrong: ["The 60° launch travels farther horizontally because it is in the air longer", "The 30° launch travels farther because v_x is larger", "Both reach the same maximum height"],
        explanation: "Range R = (v₀²/g)sin(2θ) is identical for complementary angles since sin(60°) = sin(120°), while flight time T = 2v₀sinθ/g is larger for 60°." },
      { type: "Scaling", topic: "Braking Distance Scaling", diff: "easy",
        prompt: "A car traveling at speed v requires distance D to brake to a stop at constant deceleration. If the car instead travels at 3v with the same braking acceleration, what is its new stopping distance?",
        ans: "9D (stopping distance scales with v²)",
        wrong: ["3D", "6D", "1.73D"],
        explanation: "From 0 = v² − 2ad, stopping distance d = v²/(2a) ∝ v². Tripling speed multiplies stopping distance by 3² = 9." },
      { type: "Scaling", topic: "Free-Fall Height vs. Time", diff: "easy",
        prompt: "A rock dropped from rest falls a distance H in time T. How far does it fall from rest in time 2T?",
        ans: "4H",
        wrong: ["2H", "3H", "8H"],
        explanation: "From y = ½gt², vertical distance from rest scales as t². Doubling time gives (2)² = 4 times the fall distance." },
      { type: "Scaling", topic: "Projectile Range Scaling", diff: "medium",
        prompt: "A cannon launches a shell on level ground at speed v₀ and angle θ, achieving range R. If the launch speed is doubled to 2v₀ on a planet with gravity 2g at the same angle θ, what is the new range?",
        ans: "2R",
        wrong: ["R (unchanged)", "4R", "R/2"],
        explanation: "R = v₀²sin(2θ)/g. Doubling v₀ multiplies the numerator by 4 while doubling g multiplies the denominator by 2 → 4/2 = 2R." },
      { type: "Conceptual", topic: "Relative Velocity (River Crossing)", diff: "medium",
        prompt: "A swimmer who swims at 2 m/s in still water wants to cross a flowing river in the SHORTEST possible time. Which direction should she aim?",
        ans: "Straight perpendicular to the opposite bank (all of her speed goes toward crossing)",
        wrong: ["Angled slightly upstream to fight the current", "Angled downstream to ride the current", "Time is identical at any angle"],
        explanation: "Crossing time is t = W / v_⊥. Aiming straight across maximizes v_⊥ = 2 m/s and minimizes crossing time (the current only drifts her downstream)." },
      { type: "Conceptual", topic: "Relative Motion (Plane Package Drop)", diff: "medium",
        prompt: "A cargo plane flies horizontally at constant velocity and drops a supply crate (neglect air drag). Where is the plane directly when the crate hits the ground?",
        ans: "Directly overhead the crate (both share the same constant horizontal velocity)",
        wrong: ["Far ahead of the crate", "Far behind the crate", "Depends on the crate's mass"],
        explanation: "Without air drag, the crate keeps the plane's exact horizontal velocity v_x throughout its fall, staying directly underneath the plane." },
      { type: "Graph/Table", topic: "Reading Average Acceleration from Table", diff: "easy",
        prompt: "A sprinter's velocity table reads: t = 0 s → 0 m/s; t = 2 s → 6 m/s; t = 5 s → 12 m/s; t = 8 s → 12 m/s. What is the sprinter's average acceleration between t = 2 s and t = 5 s?",
        ans: "2.0 m/s²",
        wrong: ["4.0 m/s²", "1.5 m/s²", "3.0 m/s²"],
        explanation: "a_avg = Δv / Δt = (12 − 6) / (5 − 2) = 6 / 3 = 2.0 m/s²." },
      { type: "AP Style/Lab", topic: "Two-Object Catch-Up Graph", diff: "hard",
        prompt: "AP Style: Car A moves at constant velocity 15 m/s and passes stationary Car B at t = 0. Car B immediately accelerates from rest at 3 m/s². At the instant both cars have the SAME velocity (t = 5 s), which statement is true?",
        ans: "Car A is still ahead of Car B — this is the instant of MAXIMUM separation distance",
        wrong: ["Car B has just caught up to Car A", "Car B is ahead of Car A", "Their separation distance is zero"],
        explanation: "Until v_B reaches v_A (at t = 5 s), Car A moves faster so the gap GROWS. Car B catches Car A much later, at t = 10 s (twice the equal-speed time)!" },
      { type: "Conceptual", topic: "Average Velocity vs. Average Speed", diff: "easy",
        prompt: "A runner jogs 400 m around one full lap of an oval track and finishes at the exact starting line in 80 s. What are her average speed and average velocity magnitude?",
        ans: "Average speed = 5.0 m/s; average velocity = 0 m/s",
        wrong: ["Both are 5.0 m/s", "Both are 0 m/s", "Average speed = 0 m/s; average velocity = 5.0 m/s"],
        explanation: "Total distance = 400 m → speed = 400/80 = 5.0 m/s. Net displacement = 0 m (back at start) → average velocity = 0 m/s." },
    ],
    [
      // Gen 1: Constant acceleration displacement x = v0*t + 0.5*a*t^2
      (r) => {
        const v0 = pickAt([2, 4, 6, 8, 10, 5, 12, 3, 7, 9], r);
        const a = pickAt([2, 3, 4, 5, 2, 6, 3, 4, 2, 5], r + 2);
        const t = pickAt([3, 4, 5, 6, 4, 3, 5, 6, 7, 4], r + 1);
        const dx = v0 * t + 0.5 * a * t * t;
        const vf = v0 + a * t;
        return {
          type: "Numerical", topic: "1D Constant Acceleration", diff: diffByRound(r),
          prompt: `A cyclist moving at ${v0} m/s accelerates uniformly at ${a} m/s² for ${t} s along a straight road. How far does the cyclist travel during these ${t} s?`,
          ans: `${dx.toFixed(1)} m`,
          wrong: [`${(v0 * t + a * t * t).toFixed(1)} m`, `${(0.5 * a * t * t).toFixed(1)} m`, `${(vf * t).toFixed(1)} m`],
          explanation: `Use Δx = v₀t + ½at² = (${v0})(${t}) + ½(${a})(${t})² = ${v0 * t} + ${(0.5 * a * t * t).toFixed(1)} = ${dx.toFixed(1)} m.`
        };
      },
      // Gen 2: Time-independent v^2 = v0^2 + 2ad (braking / runway)
      (r) => {
        const v0 = pickAt([12, 16, 20, 24, 30, 18, 22, 28, 14, 26], r);
        const a = pickAt([2, 4, 5, 6, 3, 4, 5, 7, 2, 8], r + 1);
        const d = (v0 * v0) / (2 * a);
        return {
          type: "Numerical", topic: "Braking Distance (v² = v₀² + 2aΔx)", diff: diffByRound(r),
          prompt: `A car traveling at ${v0} m/s slams on the brakes and decelerates uniformly at ${a} m/s² until it comes to a complete stop. What is its stopping distance?`,
          ans: `${d.toFixed(1)} m`,
          wrong: [`${(v0 * v0 / a).toFixed(1)} m`, `${(v0 / a).toFixed(1)} m`, `${(0.5 * v0 * a).toFixed(1)} m`],
          explanation: `From v² = v₀² − 2ad with v = 0: d = v₀² / (2a) = ${v0}² / (2 × ${a}) = ${d.toFixed(1)} m.`
        };
      },
      // Gen 3: Horizontal cliff launch range R = v0 * sqrt(2H/g)
      (r) => {
        const H = pickAt([20, 45, 80, 125, 5, 20, 45, 80, 125, 180], r);
        const v0 = pickAt([8, 12, 15, 20, 14, 25, 18, 10, 22, 16], r + 3);
        const t = Math.sqrt((2 * H) / G);
        const R = v0 * t;
        return {
          type: "Numerical", topic: "Horizontal Projectile from Cliff", diff: diffByRound(r),
          prompt: `A stone is thrown horizontally at ${v0} m/s off the edge of a ${H} m vertical cliff (use g = 10 m/s²). How far horizontally from the base of the cliff does it land?`,
          ans: `${R.toFixed(1)} m`,
          wrong: [`${(v0 * (H / G)).toFixed(1)} m`, `${(0.5 * R).toFixed(1)} m`, `${(R * 1.41).toFixed(1)} m`],
          explanation: `Fall time depends only on height: t = √(2H/g) = √(${2 * H}/10) = ${t.toFixed(1)} s. Horizontal range R = v₀t = ${v0} × ${t.toFixed(1)} = ${R.toFixed(1)} m.`
        };
      },
      // Gen 4: Vertical toss max height & total air time
      (r) => {
        const v0 = pickAt([15, 20, 25, 30, 35, 40, 12, 18, 22, 28], r);
        const h = (v0 * v0) / (2 * G);
        const T = (2 * v0) / G;
        return {
          type: "Numerical", topic: "Vertical Free Fall", diff: diffByRound(r),
          prompt: `A ball is launched straight upward at ${v0} m/s from ground level (use g = 10 m/s², neglect drag). What maximum height does it reach?`,
          ans: `${h.toFixed(1)} m`,
          wrong: [`${(h * 2).toFixed(1)} m`, `${(v0 / G).toFixed(1)} m`, `${(T * 10).toFixed(1)} m`],
          explanation: `At max height v_y = 0, so H = v₀²/(2g) = ${v0}² / 20 = ${h.toFixed(1)} m (and total air time is ${T.toFixed(1)} s).`
        };
      },
      // Gen 5: Angled projectile level-ground range (30°/45°/60°)
      (r) => {
        const v0 = pickAt([10, 20, 30, 40, 25, 15, 35, 50, 22, 18], r);
        const ang = pickAt([30, 45, 60, 37, 53], r);
        const rad = (ang * Math.PI) / 180;
        const R = (v0 * v0 * Math.sin(2 * rad)) / G;
        const hMax = (v0 * Math.sin(rad)) ** 2 / (2 * G);
        return {
          type: "Numerical", topic: "Angled 2D Projectile Range", diff: diffByRound(r),
          prompt: `A ball is kicked from level ground at ${v0} m/s at an angle of ${ang}° above the horizontal (use g = 10 m/s²). What is its horizontal range?`,
          ans: `${R.toFixed(1)} m`,
          wrong: [`${hMax.toFixed(1)} m`, `${((v0 * v0 * Math.sin(rad)) / G).toFixed(1)} m`, `${(R * 0.5).toFixed(1)} m`],
          explanation: `Use R = v₀² sin(2θ) / g = (${v0}² × sin(${2 * ang}°)) / 10 = ${R.toFixed(1)} m.`
        };
      },
      // Gen 6: Graph/Table — Trapezoidal v-t area displacement
      (r) => {
        const v1 = pickAt([4, 6, 8, 10, 12, 2, 5, 9, 14, 16], r);
        const v2 = pickAt([12, 18, 20, 22, 24, 10, 15, 21, 26, 28], r);
        const dt = pickAt([4, 5, 6, 8, 3, 7, 5, 4, 6, 10], r + 2);
        const disp = 0.5 * (v1 + v2) * dt;
        return {
          type: "Graph/Table", topic: "v–t Graph Displacement Area", diff: diffByRound(r),
          prompt: `On a velocity-time graph, a cart's velocity increases linearly from ${v1} m/s to ${v2} m/s over a time interval of ${dt} s. What is its displacement during this interval?`,
          ans: `${disp.toFixed(1)} m`,
          wrong: [`${(v2 * dt).toFixed(1)} m`, `${(0.5 * (v2 - v1) * dt).toFixed(1)} m`, `${((v2 - v1) / dt).toFixed(1)} m`],
          explanation: `Area of the trapezoid under the v–t line is Δx = ½(v₁ + v₂)Δt = ½(${v1} + ${v2})(${dt}) = ${disp.toFixed(1)} m.`
        };
      },
      // Gen 7: Catch-up chase (constant v speeder vs accelerating patrol)
      (r) => {
        const vs = pickAt([12, 15, 18, 20, 24, 14, 16, 22, 25, 30], r);
        const a = pickAt([3, 5, 6, 4, 4, 2, 4, 4, 5, 6], r);
        const tCatch = (2 * vs) / a;
        return {
          type: "Numerical", topic: "Two-Object Catch-Up Chase", diff: diffByRound(r),
          prompt: `A speeder passes a parked patrol car at a constant ${vs} m/s. At that instant, the patrol car accelerates from rest at ${a} m/s². How many seconds does it take the patrol car to catch the speeder?`,
          ans: `${tCatch.toFixed(1)} s`,
          wrong: [`${(vs / a).toFixed(1)} s`, `${(tCatch * 2).toFixed(1)} s`, `${Math.sqrt(2 * vs / a).toFixed(1)} s`],
          explanation: `Set positions equal: v_s·t = ½at² → t = 2v_s / a = 2(${vs}) / ${a} = ${tCatch.toFixed(1)} s (note: equal speed occurs halfway at ${(vs / a).toFixed(1)} s).`
        };
      },
      // Gen 8: Symbolic scaling ratios (time, height, range)
      (r) => {
        const k = pickAt([2, 3, 4, 5, 2, 3, 4, 2, 3, 6], r);
        if (r % 2 === 0) {
          return {
            type: "Scaling", topic: "Projectile Height Scaling", diff: diffByRound(r),
            prompt: `A ball launched upward at speed v₀ reaches maximum height H. If the launch speed is multiplied by ${k} (same angle, no air drag), what is its new maximum height?`,
            ans: `${k * k}H`,
            wrong: [`${k}H`, `${2 * k}H`, `H / ${k * k}`],
            explanation: `Maximum height H = (v₀ sin θ)² / (2g) ∝ v₀². Multiplying speed by ${k} multiplies max height by ${k}² = ${k * k}.`
          };
        }
        return {
          type: "Scaling", topic: "Linearized Graph Slope (AP Lab)", diff: diffByRound(r),
          prompt: `AP Lab: A student plots displacement d vs. t² for a cart accelerating from rest down a track and finds a best-fit line with slope ${k * 1.5} m/s². What is the cart's acceleration a?`,
          ans: `${(k * 3).toFixed(1)} m/s²`,
          wrong: [`${(k * 1.5).toFixed(1)} m/s²`, `${(k * 0.75).toFixed(1)} m/s²`, `${(k * 6).toFixed(1)} m/s²`],
          explanation: `Since d = (½a)t², the slope equals ½a. Therefore a = 2 × slope = 2 × ${(k * 1.5).toFixed(1)} = ${(k * 3).toFixed(1)} m/s².`
        };
      },
      // Gen 9: Relative velocity (river / tailwind)
      (r) => {
        const vw = pickAt([3, 4, 5, 6, 8, 5, 12, 9, 6, 7], r);
        const vc = pickAt([4, 3, 12, 8, 6, 5, 5, 12, 4, 24], r);
        const vRes = Math.hypot(vw, vc);
        return {
          type: "Numerical", topic: "2D Relative Velocity Vectors", diff: diffByRound(r),
          prompt: `A boat aims straight north across a river at ${vw} m/s relative to the water while the river flows east at ${vc} m/s. What is the boat's resultant speed relative to the riverbank?`,
          ans: `${vRes.toFixed(1)} m/s`,
          wrong: [`${(vw + vc).toFixed(1)} m/s`, `${Math.abs(vw - vc).toFixed(1)} m/s`, `${(0.5 * (vw + vc)).toFixed(1)} m/s`],
          explanation: `North and East velocities are perpendicular, so combine via Pythagorean theorem: v = √(${vw}² + ${vc}²) = ${vRes.toFixed(1)} m/s.`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 2: FORCE & TRANSLATIONAL DYNAMICS (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "unit-2-dynamics",
    { title: "Unit 2: Force, Newton's Laws, Friction & Circular Motion", course: "AP Physics 1", prefix: "P1-U2" },
    [
      { type: "Conceptual", topic: "Newton's 3rd Law (Action-Reaction)", diff: "easy",
        prompt: "A heavy 10,000 kg semi-truck collides head-on with a 1,000 kg compact car. During the collision, how does the force exerted by the truck on the car compare to the force exerted by the car on the truck?",
        ans: "They are EQUAL in magnitude and opposite in direction",
        wrong: ["The truck exerts 10× more force on the car", "The car exerts more force because it accelerates more", "The truck exerts more force only if moving faster"],
        explanation: "By Newton's 3rd Law, interaction forces between two objects are ALWAYS equal and opposite! The car only has 10× greater ACCELERATION (a = F/m)." },
      { type: "Conceptual", topic: "Newton's 1st Law (Constant Velocity)", diff: "easy",
        prompt: "A crate slides across a rough warehouse floor at a CONSTANT velocity of 4.0 m/s while pushed horizontally with 60 N. What is the magnitude of the kinetic friction force?",
        ans: "Exactly 60 N (constant velocity means ΣF = 0)",
        wrong: ["Less than 60 N so it can keep moving forward", "Greater than 60 N", "0 N because acceleration is zero"],
        explanation: "Constant velocity implies a = 0, so ΣF = 0. Therefore kinetic friction must exactly balance the 60 N applied push." },
      { type: "Conceptual", topic: "Apparent Weight in Elevator", diff: "easy",
        prompt: "You stand on a bathroom scale inside an elevator moving UPWARD while SLOWING DOWN to stop at the top floor. How does the scale reading F_N compare to your true weight mg?",
        ans: "F_N < mg (acceleration points downward while slowing down moving up)",
        wrong: ["F_N > mg because you are moving upward", "F_N = mg", "F_N = 0 N"],
        explanation: "Moving upward and slowing down means acceleration a is DOWNWARD. From mg − F_N = ma, F_N = m(g − a) < mg." },
      { type: "Conceptual", topic: "Static vs. Kinetic Friction Trap", diff: "medium",
        prompt: "A 10 kg box rests on a floor with μ_s = 0.50 and μ_k = 0.30 (use g = 10 m/s²). You push horizontally with 35 N. What is the actual friction force acting on the box?",
        ans: "35 N (box stays at rest; static friction only matches what is needed up to f_s,max = 50 N)",
        wrong: ["50 N", "30 N", "0 N"],
        explanation: "NEVER blindly set f_s = μ_s F_N! Max static friction is 0.50 × 100 = 50 N. Since your 35 N push is below 50 N, the box doesn't move and f_s = 35 N." },
      { type: "Conceptual", topic: "Free-Body Diagram on Incline", diff: "medium",
        prompt: "A block slides down a frictionless 30° incline. Which forces should be drawn on its Free-Body Diagram?",
        ans: "Only two forces: Gravity (mg straight down) and Normal force (F_N perpendicular to ramp)",
        wrong: ["Gravity, Normal force, and a separate 'ma' force down the ramp", "Gravity, Normal force, and mg sin θ as a third arrow", "Only Normal force and mg sin θ"],
        explanation: "AP FBD Rule: Never draw 'ma' or split components alongside mg on an official FBD! Only real physical interactions (mg and F_N) belong." },
      { type: "Conceptual", topic: "Uniform Circular Motion Acceleration", diff: "easy",
        prompt: "A car rounds a flat circular track at a constant speed of 20 m/s. Which statement about the car's net force is correct?",
        ans: "Net force points radially INWARD toward the center of the circle, provided by static friction",
        wrong: ["Net force is zero because speed is constant", "Net force points forward tangent to the track", "A centrifugal force pushes the car outward"],
        explanation: "Changing direction requires centripetal acceleration a_c = v²/r toward the center. On a flat road, inward static friction supplies this centripetal force." },
      { type: "Conceptual", topic: "Car Over a Hilltop (Normal Force)", diff: "medium",
        prompt: "A car crests the top of a circular hill of radius R at speed v. What is the expression for the normal force F_N from the road at the very top?",
        ans: "F_N = mg − mv²/R",
        wrong: ["F_N = mg + mv²/R", "F_N = mv²/R", "F_N = mg"],
        explanation: "The center of the hill's circle is BELOW the car, so inward is downward: mg − F_N = mv²/R → F_N = mg − mv²/R." },
      { type: "Conceptual", topic: "Vertical Loop Top Minimum Speed", diff: "medium",
        prompt: "A roller coaster car passes upside-down through the top of a vertical circular loop of radius R. What condition defines the minimum safe speed to stay on the track?",
        ans: "Normal force drops to zero (F_N = 0), so gravity alone provides centripetal force: v_min = √(gR)",
        wrong: ["Velocity drops to zero at the top", "Normal force equals mg upward", "Gravity drops to zero at the top"],
        explanation: "At the threshold of losing contact, F_N → 0 while gravity still pulls downward toward the center: mg = mv²/R → v_min = √(gR)." },
      { type: "AP Style/Lab", topic: "Experimental Design — Coefficient of Friction", diff: "medium",
        prompt: "AP Style: A student places a block on an adjustable wooden board and slowly tilts the board until the block JUST begins to slide at angle θ_c. How is μ_s calculated from θ_c?",
        ans: "μ_s = tan(θ_c) — independent of block mass and gravity!",
        wrong: ["μ_s = sin(θ_c)", "μ_s = cos(θ_c)", "μ_s = 1 / tan(θ_c)"],
        explanation: "At the slip threshold: mg sin θ_c = μ_s (mg cos θ_c) → mg cancels, leaving μ_s = sin θ_c / cos θ_c = tan θ_c." },
      { type: "AP Style/Lab", topic: "Modified Atwood Machine (Internal Tension)", diff: "hard",
        prompt: "AP QQT: Block M sits on a frictionless table tied over a pulley to hanging mass m. How does the string tension T compare to the hanging weight mg while accelerating?",
        ans: "T < mg (hanging mass accelerates downward, so net force mg − T must be downward)",
        wrong: ["T = mg always", "T > mg because it pulls both blocks", "T = (M + m)g"],
        explanation: "Since hanging mass m accelerates downward, mg − T = ma > 0, so T = mg − ma = [Mm/(M+m)]g is strictly LESS than mg!" },
      { type: "Scaling", topic: "Universal Gravitation Scaling", diff: "medium",
        prompt: "Planet X has TWICE Earth's mass (2M_E) and TWICE Earth's radius (2R_E). What is the surface gravitational field g_X on Planet X in terms of Earth's g?",
        ans: "g / 2",
        wrong: ["g (unchanged)", "2g", "g / 4"],
        explanation: "g = GM / R². Plugging 2M and 2R gives G(2M)/(2R)² = (2/4)g = ½g." },
      { type: "Scaling", topic: "Centripetal Force Scaling", diff: "easy",
        prompt: "A ball on a string whirls in a horizontal circle with tension T. If you double its speed (2v) while keeping radius r constant, what is the new tension?",
        ans: "4T",
        wrong: ["2T", "T / 2", "8T"],
        explanation: "F_c = mv² / r ∝ v². Doubling speed quadruples the required centripetal force." },
      { type: "Graph/Table", topic: "Reading Hooke's Law Spring Constant", diff: "easy",
        prompt: "A lab graph of spring restoring force magnitude F (vertical axis, N) vs. stretch Δx (horizontal axis, m) is a straight line passing through (0, 0) and (0.20 m, 16 N). What is the spring constant k?",
        ans: "80 N/m",
        wrong: ["3.2 N/m", "16 N/m", "40 N/m"],
        explanation: "By Hooke's Law |F_s| = kΔx, the slope of F vs. Δx equals k = 16 / 0.20 = 80 N/m." },
      { type: "Conceptual", topic: "Satellite Orbit Mass Independence", diff: "medium",
        prompt: "A 500 kg satellite and a 2,000 kg satellite both travel in stable circular orbits at the exact same altitude above Earth. How do their orbital speeds compare?",
        ans: "Identical — orbital speed v = √(GM_E / r) is independent of satellite mass",
        wrong: ["The heavier satellite orbits twice as fast", "The lighter satellite orbits twice as fast", "The heavier satellite orbits 4× faster"],
        explanation: "Setting GM_E m / r² = mv² / r cancels the satellite's mass m completely, yielding v = √(GM_E / r)." },
      { type: "AP Style/Lab", topic: "Atwood Machine Linearization", diff: "hard",
        prompt: "AP Lab: In a vertical Atwood machine with constant total mass (m₁ + m₂ = M_tot), a student shifts small washers from m₂ to m₁ and plots acceleration a vs. mass difference (m₁ − m₂). What does the slope equal?",
        ans: "g / (m₁ + m₂) = g / M_tot",
        wrong: ["g", "M_tot · g", "1 / g"],
        explanation: "For an Atwood machine, a = [(m₁ − m₂) / (m₁ + m₂)]g. Holding M_tot fixed makes a linear in (m₁ − m₂) with slope g / M_tot!" },
      { type: "Conceptual", topic: "Flat Curve Max Speed Mass Independence", diff: "medium",
        prompt: "A lightweight sports car and a heavy SUV (twice the mass) have identical tires (same μ_s) rounding the same flat circular curve. Which has a higher maximum safe speed before skidding?",
        ans: "Both have the exact same maximum speed v_max = √(μ_s g r)",
        wrong: ["The heavier SUV because it has greater normal force", "The lighter sports car because it needs less centripetal force", "The SUV by √2"],
        explanation: "From μ_s mg = mv²/r, mass cancels out completely: v_max = √(μ_s g r)!" },
      { type: "Conceptual", topic: "Contacting Blocks Internal Force", diff: "hard",
        prompt: "A horizontal force F pushes a 2 kg block (left) which pushes a 6 kg block (right) across a frictionless floor. What fraction of F is the contact force between the two blocks?",
        ans: "3/4 of F (the contact force only accelerates the trailing 6 kg block)",
        wrong: ["1/4 of F", "1/2 of F", "All of F"],
        explanation: "System accel a = F / (2 + 6) = F/8. The contact force pushes only the 6 kg block: F_contact = 6a = (6/8)F = ¾F." },
      { type: "Conceptual", topic: "Conical Pendulum Forces", diff: "hard",
        prompt: "A bob on a string swings in a horizontal circle (conical pendulum) at constant angle θ to the vertical. Which force component provides the inward centripetal force?",
        ans: "The horizontal component of tension, T sin θ",
        wrong: ["Gravity mg", "The vertical component of tension, T cos θ", "Full tension T"],
        explanation: "Vertical equilibrium gives T cos θ = mg, while the inward horizontal component T sin θ = mv²/r provides the centripetal force." },
    ],
    [
      // Gen 1: Elevator tension / scale reading T = m(g + a)
      (r) => {
        const m = pickAt([4, 5, 6, 8, 10, 12, 15, 20, 50, 60], r);
        const a = pickAt([2, -2, 3, -4, 4, -3, 5, -2, 2.5, -5], r);
        const T = m * (G + a);
        const dir = a > 0 ? "upward" : "downward";
        return {
          type: "Numerical", topic: "Elevator / Vertical Tension", diff: diffByRound(r),
          prompt: `A ${m} kg elevator load accelerates ${dir} at ${Math.abs(a)} m/s² (use g = 10 m/s²). What is the tension in the supporting cable?`,
          ans: `${T.toFixed(0)} N`,
          wrong: [`${(m * G).toFixed(0)} N`, `${(m * (G - a)).toFixed(0)} N`, `${(m * Math.abs(a)).toFixed(0)} N`],
          explanation: `Apply ΣF_y = ma taking upward positive: T − mg = m(${a}) → T = ${m}(10 ${a >= 0 ? "+" : "−"} ${Math.abs(a)}) = ${T.toFixed(0)} N.`
        };
      },
      // Gen 2: Horizontal pull with kinetic friction a = (F - mu*mg)/m
      (r) => {
        const m = pickAt([4, 5, 8, 10, 6, 12, 5, 10, 8, 4], r);
        const mu = pickAt([0.2, 0.25, 0.3, 0.4, 0.2, 0.25, 0.3, 0.2, 0.4, 0.5], r);
        const F = pickAt([24, 30, 40, 60, 30, 54, 35, 50, 56, 36], r);
        const fk = mu * m * G;
        const a = (F - fk) / m;
        return {
          type: "Numerical", topic: "Kinetic Friction & Newton's 2nd Law", diff: diffByRound(r),
          prompt: `A ${m} kg crate is pulled horizontally across a rough floor (μ_k = ${mu}) with a ${F} N force (use g = 10 m/s²). What is its horizontal acceleration?`,
          ans: `${a.toFixed(2)} m/s²`,
          wrong: [`${(F / m).toFixed(2)} m/s²`, `${((F + fk) / m).toFixed(2)} m/s²`, `${(mu * G).toFixed(2)} m/s²`],
          explanation: `f_k = μ_k mg = ${mu}(${m})(10) = ${fk.toFixed(1)} N. Then a = (F − f_k)/m = (${F} − ${fk.toFixed(1)}) / ${m} = ${a.toFixed(2)} m/s².`
        };
      },
      // Gen 3: Incline acceleration (frictionless or rough)
      (r) => {
        const ang = pickAt([30, 37, 45, 53, 30, 60, 37, 45, 53, 30], r);
        const mu = r % 2 === 0 ? 0 : pickAt([0.1, 0.2, 0.15, 0.25, 0.3], r);
        const rad = (ang * Math.PI) / 180;
        const a = G * (Math.sin(rad) - mu * Math.cos(rad));
        const desc = mu === 0 ? "frictionless" : `rough (μ_k = ${mu})`;
        return {
          type: "Numerical", topic: "Inclined Plane Dynamics", diff: diffByRound(r),
          prompt: `A block slides down a ${desc} ${ang}° incline (use g = 10 m/s²). What is its acceleration down the ramp?`,
          ans: `${a.toFixed(2)} m/s²`,
          wrong: [`${(G * Math.cos(rad)).toFixed(2)} m/s²`, `${(G * Math.sin(rad) + mu * G * Math.cos(rad)).toFixed(2)} m/s²`, `${G.toFixed(2)} m/s²`],
          explanation: `Along the incline, a = g(sin θ${mu > 0 ? " − μ_k cos θ" : ""}) = 10(sin ${ang}°${mu > 0 ? ` − ${mu} cos ${ang}°` : ""}) = ${a.toFixed(2)} m/s².`
        };
      },
      // Gen 4: Vertical Atwood Machine a = (m2-m1)/(m1+m2) * g
      (r) => {
        const m1 = pickAt([2, 3, 4, 2, 5, 3, 4, 6, 1, 5], r);
        const m2 = pickAt([6, 5, 6, 8, 15, 7, 12, 14, 4, 10], r);
        const a = ((m2 - m1) / (m1 + m2)) * G;
        const T = (2 * m1 * m2 * G) / (m1 + m2);
        return {
          type: "Numerical", topic: "Atwood Machine System", diff: diffByRound(r),
          prompt: `A ${m1} kg mass and a ${m2} kg mass hang from opposite sides of a light frictionless pulley (use g = 10 m/s²). What is the magnitude of the system's acceleration?`,
          ans: `${a.toFixed(2)} m/s²`,
          wrong: [`${((m2 / (m1 + m2)) * G).toFixed(2)} m/s²`, `${(((m2 - m1) / m2) * G).toFixed(2)} m/s²`, `${G.toFixed(2)} m/s²`],
          explanation: `Treat both blocks as one system: a = (m₂ − m₁)g / (m₁ + m₂) = (${m2} − ${m1})(10) / ${m1 + m2} = ${a.toFixed(2)} m/s² (string tension T = ${T.toFixed(1)} N).`
        };
      },
      // Gen 5: Flat circular curve max speed v = sqrt(mu*g*r)
      (r) => {
        const mu = pickAt([0.4, 0.5, 0.8, 0.6, 0.45, 0.72, 0.5, 0.9, 0.36, 0.64], r);
        const rad = pickAt([40, 50, 80, 60, 50, 50, 80, 40, 100, 100], r);
        const vMax = Math.sqrt(mu * G * rad);
        return {
          type: "Numerical", topic: "Circular Motion — Flat Curve", diff: diffByRound(r),
          prompt: `A car rounds a flat unbanked curve of radius ${rad} m where static friction is μ_s = ${mu} (use g = 10 m/s²). What is the maximum speed before skidding?`,
          ans: `${vMax.toFixed(1)} m/s`,
          wrong: [`${(mu * G * rad).toFixed(1)} m/s`, `${Math.sqrt(G * rad).toFixed(1)} m/s`, `${(vMax * 0.5).toFixed(1)} m/s`],
          explanation: `Static friction supplies centripetal force: μ_s mg = mv²/r → v_max = √(μ_s g r) = √(${mu} × 10 × ${rad}) = ${vMax.toFixed(1)} m/s.`
        };
      },
      // Gen 6: Vertical circle bottom normal force F_N = mg + mv^2/R
      (r) => {
        const m = pickAt([2, 3, 4, 5, 1, 6, 2, 4, 5, 8], r);
        const v = pickAt([6, 8, 10, 12, 5, 10, 8, 14, 10, 12], r);
        const R = pickAt([4, 4, 5, 6, 2.5, 10, 8, 7, 4, 6], r);
        const fn = m * G + (m * v * v) / R;
        return {
          type: "Numerical", topic: "Vertical Loop Bottom Normal Force", diff: diffByRound(r),
          prompt: `A ${m} kg cart passes the very bottom of a vertical circular dip of radius ${R} m at ${v} m/s (use g = 10 m/s²). What is the normal force exerted by the track?`,
          ans: `${fn.toFixed(1)} N`,
          wrong: [`${Math.abs(m * G - (m * v * v) / R).toFixed(1)} N`, `${((m * v * v) / R).toFixed(1)} N`, `${(m * G).toFixed(1)} N`],
          explanation: `At the bottom, center is UPWARD: F_N − mg = mv²/R → F_N = mg + mv²/R = ${m * G} + ${((m * v * v) / R).toFixed(1)} = ${fn.toFixed(1)} N.`
        };
      },
      // Gen 7: Two contacting blocks contact force
      (r) => {
        const m1 = pickAt([2, 3, 4, 5, 1, 6, 2, 4, 3, 5], r);
        const m2 = pickAt([3, 7, 6, 5, 4, 4, 8, 12, 9, 15], r);
        const F = pickAt([20, 40, 50, 30, 25, 60, 40, 80, 36, 100], r);
        const fc = (F * m2) / (m1 + m2);
        return {
          type: "Numerical", topic: "Contacting Blocks (Internal Force)", diff: diffByRound(r),
          prompt: `A ${F} N horizontal force pushes Block 1 (${m1} kg) directly against Block 2 (${m2} kg) across a frictionless floor. What is the contact force Block 1 exerts on Block 2?`,
          ans: `${fc.toFixed(1)} N`,
          wrong: [`${F.toFixed(1)} N`, `${((F * m1) / (m1 + m2)).toFixed(1)} N`, `${(F / (m1 + m2)).toFixed(1)} N`],
          explanation: `System acceleration a = ${F}/(${m1}+${m2}) = ${(F / (m1 + m2)).toFixed(2)} m/s². Contact force pushes only Block 2: F₁→₂ = m₂a = ${fc.toFixed(1)} N.`
        };
      },
      // Gen 8: Universal Gravitation & circular orbit scaling
      (r) => {
        const mMult = pickAt([2, 3, 4, 2, 6, 8, 4, 9, 3, 5], r);
        const rMult = pickAt([2, 3, 2, 4, 2, 2, 4, 3, 1, 5], r);
        const ratio = mMult / (rMult * rMult);
        const fmt = Number.isInteger(ratio) ? `${ratio}F` : `${ratio.toFixed(2)}F`;
        return {
          type: "Scaling", topic: "Newton's Law of Gravitation Scaling", diff: diffByRound(r),
          prompt: `Two asteroids feel gravitational attraction F. If one asteroid's mass is multiplied by ${mMult} and the center-to-center distance between them is multiplied by ${rMult}, what is the new gravitational force?`,
          ans: fmt,
          wrong: [`${(mMult / rMult).toFixed(2).replace(/\.00$/, "")}F`, `${(mMult * rMult).toFixed(0)}F`, `${(rMult * rMult / mMult).toFixed(2).replace(/\.00$/, "")}F`],
          explanation: `By F = Gm₁m₂/r², multiplying numerator by ${mMult} and denominator by ${rMult}² = ${rMult * rMult} gives a factor of ${mMult}/${rMult * rMult} → ${fmt}.`
        };
      },
      // Gen 9: Modified Atwood with frictionless table
      (r) => {
        const M = pickAt([3, 4, 6, 8, 5, 7, 9, 2, 6, 12], r);
        const m = pickAt([2, 1, 4, 2, 5, 3, 1, 3, 2, 4], r);
        const a = (m * G) / (M + m);
        const T = M * a;
        return {
          type: "Numerical", topic: "Modified Atwood Machine", diff: diffByRound(r),
          prompt: `A ${M} kg block on a frictionless table is connected over an ideal pulley to a hanging ${m} kg block (use g = 10 m/s²). What is the string tension T?`,
          ans: `${T.toFixed(1)} N`,
          wrong: [`${(m * G).toFixed(1)} N`, `${(M * G).toFixed(1)} N`, `${((M + m) * G).toFixed(1)} N`],
          explanation: `System accel a = mg / (M + m) = ${m * G} / ${M + m} = ${a.toFixed(2)} m/s². On the table block, T = Ma = ${T.toFixed(1)} N (< mg = ${m * G} N!).`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 3: WORK, ENERGY & POWER (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "unit-3-energy",
    { title: "Unit 3: Work, Energy Conservation, Springs & Power", course: "AP Physics 1", prefix: "P1-U3" },
    [
      { type: "Conceptual", topic: "Zero Work by Perpendicular Forces", diff: "easy",
        prompt: "A satellite moves in a circular orbit around Earth at constant speed. How much work does Earth's gravitational force do during one-quarter of an orbit?",
        ans: "0 J (gravity is always perpendicular to the displacement)",
        wrong: ["Positive work because gravity pulls it forward", "Negative work", "GMm / (4r)"],
        explanation: "Work W = Fd cos θ. For uniform circular motion, force is strictly perpendicular (θ = 90°, cos 90° = 0) to instantaneous displacement, so W = 0." },
      { type: "Conceptual", topic: "Path Independence of Gravity", diff: "easy",
        prompt: "Three identical blocks slide down three frictionless ramps of the SAME height H: one straight steep ramp, one curved slide, and one gentle ramp. Which has the highest speed at the bottom?",
        ans: "All three arrive with the exact same speed v = √(2gH)",
        wrong: ["The steepest ramp gives the highest speed", "The curved slide gives the highest speed", "The longest gentle ramp gives the highest speed"],
        explanation: "Gravity is conservative and normal force does zero work. By mgh = ½mv², final speed depends ONLY on vertical height drop H (though the steeper ramp arrives first in time!)." },
      { type: "Conceptual", topic: "Cliff Launch Impact Speed", diff: "medium",
        prompt: "From the top of a cliff, three identical balls are thrown at the same speed 20 m/s: one straight up, one horizontally, and one 45° downward (no air drag). Which hits the ground below with the greatest speed?",
        ans: "All three hit the ground with the exact same speed!",
        wrong: ["The one thrown downward hits fastest", "The one thrown upward hits fastest because it falls from higher", "The horizontal ball hits fastest"],
        explanation: "Energy is a scalar! All three start with the exact same ½mv₀² + mgh, so all three land with v_f = √(v₀² + 2gh) regardless of launch angle." },
      { type: "Conceptual", topic: "Open vs. Closed Systems (LOL Charts)", diff: "medium",
        prompt: "AP Style Classic: A block slides down a frictionless ramp. If your chosen system is the BLOCK ONLY (excluding Earth), how should you account for its gain in kinetic energy?",
        ans: "External positive work done by gravity on the block (no U_g bar exists inside a block-only system!)",
        wrong: ["U_g converts into KE inside the system", "Total energy of the block stays constant", "Normal force does positive external work"],
        explanation: "Gravitational potential energy U_g ONLY exists if Earth is included in the system! For a block-only system, gravity is an EXTERNAL force doing positive work W_ext = +mgh." },
      { type: "Conceptual", topic: "Work-Energy Theorem (Skidding)", diff: "medium",
        prompt: "A car traveling at speed v skids to a stop in distance D on dry pavement. If the car's initial speed is doubled to 2v, how does the thermal energy generated compare?",
        ans: "4 times as much thermal energy (since KE = ½mv² quadruples)",
        wrong: ["2 times as much", "The same amount", "√2 times as much"],
        explanation: "All initial kinetic energy ½mv² converts to thermal energy f_k·D. Doubling v quadruples KE, so 4× as much thermal energy is generated (and skid distance is 4D)." },
      { type: "Graph/Table", topic: "F–x Graph Area = Work", diff: "easy",
        prompt: "On a Force-versus-Position (F–x) graph, a net force rises linearly from 0 N at x = 0 m to 20 N at x = 4 m, then stays constant at 20 N from x = 4 m to x = 8 m. What is the total work done from 0 to 8 m?",
        ans: "120 J (triangle 40 J + rectangle 80 J)",
        wrong: ["160 J", "80 J", "20 J"],
        explanation: "Work equals area under F–x: triangle ½(4)(20) = 40 J plus rectangle (4)(20) = 80 J = 120 J." },
      { type: "Graph/Table", topic: "Potential Energy Curve U(x)", diff: "hard",
        prompt: "A particle with total mechanical energy E_tot = 12 J moves in a potential energy well U(x). At x = 3 m, U(3) = 4 J and the slope dU/dx is +6 J/m. What are the particle's kinetic energy and force at x = 3 m?",
        ans: "K = 8 J, and force F = −dU/dx = −6 N (pointing left)",
        wrong: ["K = 8 J, and F = +6 N (pointing right)", "K = 16 J, and F = −6 N", "K = 4 J, and F = 0 N"],
        explanation: "K = E_tot − U = 12 − 4 = 8 J, and conservative force is F = −dU/dx = −6 N (always points downhill on a U(x) graph!)." },
      { type: "Graph/Table", topic: "Turning Points on U(x) Graph", diff: "medium",
        prompt: "On a potential energy graph U(x) with a horizontal total-energy line E_tot, what physically happens at the x-values where the curve U(x) intersects E_tot?",
        ans: "Turning points where kinetic energy K = 0 and velocity momentarily reverses",
        wrong: ["Equilibrium points where force is zero", "Points of maximum speed", "Points where acceleration is zero"],
        explanation: "Where U(x) = E_tot, K = E_tot − U = 0, so the particle stops and turns back toward lower U(x)." },
      { type: "Conceptual", topic: "Spring Compression Launch Scaling", diff: "medium",
        prompt: "Compressing a vertical spring launcher by distance x shoots a marble to maximum height H above the release point. Compressing the same spring by 2x shoots the marble to what height?",
        ans: "4H (elastic potential energy ½kx² quadruples)",
        wrong: ["2H", "8H", "√2 H"],
        explanation: "From ½kx² = mgH, height H ∝ x². Doubling compression x quadruples stored energy and max height!" },
      { type: "Conceptual", topic: "Loop-the-Loop Minimum Height (2.5R)", diff: "hard",
        prompt: "A frictionless coaster car starts from rest at height h and enters a vertical circular loop of radius R. What is the minimum height h to safely clear the top of the loop?",
        ans: "2.5R (2R for height + 0.5R for minimum top kinetic energy ½mv² = ½mgR)",
        wrong: ["2.0R (just equal to the loop's diameter)", "3.0R", "1.5R"],
        explanation: "At the top, v_min² = gR, so E_top = mg(2R) + ½m(gR) = 2.5mgR → h_min = 2.5R!" },
      { type: "AP Style/Lab", topic: "Experimental Design — Spring Constant via Energy", diff: "medium",
        prompt: "AP Lab: Students compress a horizontal spring by various distances x to launch a cart of known mass m, measuring exit speed v with a photogate. What linear graph yields k from its slope?",
        ans: "Plot v² vs. x² (slope = k / m) OR plot v vs. x (slope = √(k/m))",
        wrong: ["Plot v² vs. x (slope = k/m)", "Plot v vs. x² (slope = k)", "Plot 1/v vs. x"],
        explanation: "From ½kx² = ½mv², we get v² = (k/m)x² (or v = √(k/m)·x). Plotting v² vs. x² gives a clean line with slope k/m!" },
      { type: "AP Style/Lab", topic: "Power vs. Work Comparison", diff: "easy",
        prompt: "Two identical hikers climb the exact same mountain trail from bottom to top. Hiker A takes 1 hour and Hiker B takes 2 hours. Compare their work done against gravity and average power.",
        ans: "Same work against gravity, but Hiker A develops TWICE the average power",
        wrong: ["Hiker A does twice the work and twice the power", "Hiker B does twice the work", "Both have the same work and same power"],
        explanation: "Work W = mgΔh depends only on mass and height (identical). Power P = W/t is inversely proportional to time, so half the time = 2× power." },
      { type: "Conceptual", topic: "Instantaneous Power at Constant Velocity", diff: "medium",
        prompt: "A truck engine pushes a truck up a steady hill at constant speed v against combined gravity and drag force F. What instantaneous power must the engine supply?",
        ans: "P = F · v",
        wrong: ["P = ½Fv²", "P = F / v", "P = 0 W because speed is constant"],
        explanation: "Even at constant speed (ΔKE = 0), the engine does positive work against gravity and drag at rate P = dW/dt = F·v!" },
      { type: "Conceptual", topic: "Escape Velocity Scaling", diff: "hard",
        prompt: "A rocket in a low circular orbit around a planet has orbital speed v_orb = √(GM/R). By what factor must its speed be multiplied to escape the planet's gravity completely (v_esc)?",
        ans: "√2 ≈ 1.41 (since v_esc = √(2GM/R))",
        wrong: ["2", "4", "√3"],
        explanation: "Setting ½mv_esc² − GMm/R = 0 gives v_esc = √(2GM/R) = √2 · v_orb." },
      { type: "Conceptual", topic: "Block Hitting Spring on Rough Surface", diff: "hard",
        prompt: "AP QQT: A sliding block hits a horizontal spring and compresses it on a ROUGH floor. Where does the block reach its MAXIMUM kinetic energy during compression?",
        ans: "Before maximum compression — actually right at contact (or where F_spring balances any driving force; with only friction + spring opposing motion, it slows immediately upon contact!)",
        wrong: ["At maximum compression", "Halfway to maximum compression", "After bouncing off the spring"],
        explanation: "On a horizontal rough floor, BOTH friction and the spring push backward as soon as the block touches the spring, so net force is immediately backward and KE peaks at contact!" },
      { type: "Scaling", topic: "Kinetic Energy Ratio (Momentum Equal)", diff: "hard",
        prompt: "Object A (mass m) and Object B (mass 4m) have the EXACT SAME momentum magnitude p. How does KE_A compare to KE_B?",
        ans: "KE_A = 4 × KE_B (since KE = p² / (2m), lighter mass has more KE!)",
        wrong: ["KE_A = KE_B", "KE_A = ¼ KE_B", "KE_A = 2 × KE_B"],
        explanation: "Write KE = p² / (2m). With identical p, KE is inversely proportional to mass: the 4× lighter object has 4× the kinetic energy!" },
    ],
    [
      // Gen 1: Work at an angle W = F d cos(theta)
      (r) => {
        const F = pickAt([20, 30, 40, 50, 60, 80, 100, 25, 45, 70], r);
        const d = pickAt([5, 6, 8, 10, 4, 12, 5, 8, 10, 6], r + 1);
        const ang = pickAt([60, 0, 37, 53, 60, 30, 45, 60, 0, 37], r);
        const W = F * d * Math.cos((ang * Math.PI) / 180);
        return {
          type: "Numerical", topic: "Work by an Angled Force", diff: diffByRound(r),
          prompt: `A student pulls a sled ${d} m along level snow with a ${F} N rope angled at ${ang}° above the horizontal. How much work does the rope do on the sled?`,
          ans: `${W.toFixed(1)} J`,
          wrong: [`${(F * d).toFixed(1)} J`, `${(F * d * Math.sin((ang * Math.PI) / 180) || F * d * 0.5).toFixed(1)} J`, `${(W / 2).toFixed(1)} J`],
          explanation: `Only the parallel component does work: W = Fd cos θ = (${F})(${d})cos(${ang}°) = ${W.toFixed(1)} J.`
        };
      },
      // Gen 2: Conservation of Energy roller coaster speed v = sqrt(2g(h1-h2))
      (r) => {
        const h1 = pickAt([25, 30, 40, 50, 35, 45, 60, 28, 32, 55], r);
        const h2 = pickAt([5, 10, 20, 5, 15, 25, 15, 8, 12, 10], r);
        const v = Math.sqrt(2 * G * (h1 - h2));
        return {
          type: "Numerical", topic: "Roller Coaster Energy Conservation", diff: diffByRound(r),
          prompt: `A frictionless roller coaster starts from rest at a peak ${h1} m high and coasts over a second hill ${h2} m high (use g = 10 m/s²). What is its speed atop the second hill?`,
          ans: `${v.toFixed(1)} m/s`,
          wrong: [`${Math.sqrt(2 * G * h1).toFixed(1)} m/s`, `${Math.sqrt(G * (h1 - h2)).toFixed(1)} m/s`, `${(2 * G * (h1 - h2)).toFixed(1)} m/s`],
          explanation: `By mgh₁ = mgh₂ + ½mv², mass cancels: v = √(2g(h₁ − h₂)) = √(20 × ${h1 - h2}) = ${v.toFixed(1)} m/s.`
        };
      },
      // Gen 3: Horizontal spring launch speed v = x*sqrt(k/m)
      (r) => {
        const k = pickAt([200, 400, 500, 800, 100, 300, 600, 900, 250, 450], r);
        const m = pickAt([2, 1, 5, 2, 4, 3, 6, 1, 2.5, 2], r);
        const x = pickAt([0.2, 0.3, 0.4, 0.5, 0.6, 0.25, 0.5, 0.2, 0.4, 0.3], r);
        const v = x * Math.sqrt(k / m);
        return {
          type: "Numerical", topic: "Elastic Potential → Kinetic Energy", diff: diffByRound(r),
          prompt: `A ${m} kg block compresses a horizontal spring (k = ${k} N/m) by ${x} m on a frictionless track and is released. What is its launch speed?`,
          ans: `${v.toFixed(2)} m/s`,
          wrong: [`${((k * x) / m).toFixed(2)} m/s`, `${(0.5 * k * x * x).toFixed(2)} m/s`, `${(v * 0.5).toFixed(2)} m/s`],
          explanation: `Set ½kx² = ½mv² → v = x√(k/m) = ${x}√(${k}/${m}) = ${v.toFixed(2)} m/s.`
        };
      },
      // Gen 4: Ramp + rough flat glide stopping distance d = h / mu
      (r) => {
        const h = pickAt([4, 6, 8, 10, 5, 9, 12, 7, 15, 3], r);
        const mu = pickAt([0.2, 0.25, 0.4, 0.5, 0.25, 0.3, 0.4, 0.35, 0.5, 0.2], r);
        const d = h / mu;
        return {
          type: "Numerical", topic: "Non-Conservative Work (Friction Glide)", diff: diffByRound(r),
          prompt: `A skier starts from rest at height ${h} m on a frictionless slope and glides onto a rough flat snowfield (μ_k = ${mu}) until stopping. How far does the skier slide on the flat snow?`,
          ans: `${d.toFixed(1)} m`,
          wrong: [`${(h * mu).toFixed(1)} m`, `${(d * 2).toFixed(1)} m`, `${(d * 0.5).toFixed(1)} m`],
          explanation: `All mgh dissipates via friction work μ_k mg d: mgh = μ_k mg d → d = h / μ_k = ${h} / ${mu} = ${d.toFixed(1)} m (mass and g cancel!).`
        };
      },
      // Gen 5: Motor lifting power P = mgh / t
      (r) => {
        const m = pickAt([200, 400, 500, 600, 300, 800, 250, 450, 750, 1000], r);
        const h = pickAt([10, 12, 15, 20, 8, 15, 16, 10, 12, 20], r);
        const t = pickAt([5, 8, 10, 12, 4, 20, 10, 9, 15, 25], r);
        const P = (m * G * h) / t;
        return {
          type: "Numerical", topic: "Mechanical Power (P = W/t)", diff: diffByRound(r),
          prompt: `An elevator motor lifts a ${m} kg cabin vertically by ${h} m at constant speed in ${t} s (use g = 10 m/s²). What minimum average power does the motor deliver?`,
          ans: `${(P / 1000).toFixed(2)} kW`,
          wrong: [`${((P * t) / 1000).toFixed(1)} kW`, `${(P / 2000).toFixed(2)} kW`, `${((P * 2) / 1000).toFixed(2)} kW`],
          explanation: `P = W / t = mgh / t = (${m} × 10 × ${h}) / ${t} = ${P.toFixed(0)} W = ${(P / 1000).toFixed(2)} kW.`
        };
      },
      // Gen 6: Work-Energy Theorem finding average resistive force
      (r) => {
        const m = pickAt([2, 4, 5, 10, 3, 6, 8, 12, 2, 5], r);
        const v = pickAt([10, 12, 14, 16, 20, 10, 15, 10, 18, 20], r);
        const d = pickAt([5, 8, 7, 16, 10, 6, 15, 12, 9, 25], r);
        const F = (0.5 * m * v * v) / d;
        return {
          type: "Numerical", topic: "Work-Energy Theorem (Average Braking Force)", diff: diffByRound(r),
          prompt: `A ${m} kg puck moving at ${v} m/s slides into a foam barrier and stops in ${d} m. What is the magnitude of the average stopping force exerted by the foam?`,
          ans: `${F.toFixed(1)} N`,
          wrong: [`${(F * 2).toFixed(1)} N`, `${((m * v) / d).toFixed(1)} N`, `${(0.5 * F).toFixed(1)} N`],
          explanation: `By Work-Energy Theorem, F_avg·d = ½mv² → F_avg = ½(${m})(${v}²) / ${d} = ${F.toFixed(1)} N.`
        };
      },
      // Gen 7: Graph/Table F-x triangular pulse work -> final speed
      (r) => {
        const Fmax = pickAt([20, 30, 40, 50, 60, 24, 36, 48, 80, 100], r);
        const dx = pickAt([4, 6, 5, 4, 3, 5, 4, 6, 5, 4], r);
        const m = pickAt([2, 3, 4, 5, 2, 3, 4, 6, 8, 5], r);
        const W = 0.5 * Fmax * dx;
        const vf = Math.sqrt((2 * W) / m);
        return {
          type: "Graph/Table", topic: "F–x Graph Work → Final Speed", diff: diffByRound(r),
          prompt: `A ${m} kg block starts from rest and is pushed by a net force whose F–x graph is a triangle of base ${dx} m and peak height ${Fmax} N. What is the block's final speed?`,
          ans: `${vf.toFixed(2)} m/s`,
          wrong: [`${Math.sqrt((4 * W) / m).toFixed(2)} m/s`, `${(W / m).toFixed(2)} m/s`, `${(vf * 0.5).toFixed(2)} m/s`],
          explanation: `Work W = area = ½(${dx})(${Fmax}) = ${W} J. Setting ½mv² = ${W} gives v = √(2W/m) = ${vf.toFixed(2)} m/s.`
        };
      },
      // Gen 8: Vertical spring launcher max height H = kx^2 / (2mg)
      (r) => {
        const k = pickAt([200, 400, 500, 600, 800, 300, 450, 750, 1000, 250], r);
        const x = pickAt([0.2, 0.3, 0.2, 0.4, 0.25, 0.4, 0.2, 0.2, 0.3, 0.4], r);
        const m = pickAt([0.2, 0.5, 0.25, 0.8, 0.5, 0.6, 0.3, 0.5, 0.9, 0.4], r);
        const h = (0.5 * k * x * x) / (m * G);
        return {
          type: "Numerical", topic: "Vertical Spring Launcher", diff: diffByRound(r),
          prompt: `A vertical spring (k = ${k} N/m) is compressed by ${x} m and launches a ${m} kg ball straight upward (use g = 10 m/s²). How high above the compressed launch position does the ball rise?`,
          ans: `${h.toFixed(2)} m`,
          wrong: [`${(h * 2).toFixed(2)} m`, `${(h * 0.5).toFixed(2)} m`, `${((k * x) / (m * G)).toFixed(2)} m`],
          explanation: `Conservation of energy: ½kx² = mgh → h = kx² / (2mg) = ${k}(${x})² / (2 × ${m} × 10) = ${h.toFixed(2)} m.`
        };
      },
      // Gen 9: Symbolic energy / spring scaling
      (r) => {
        const n = pickAt([2, 3, 4, 2, 3, 5, 2, 4, 3, 6], r);
        if (r % 2 === 0) {
          return {
            type: "Scaling", topic: "Kinetic Energy Speed Scaling", diff: diffByRound(r),
            prompt: `A moving car has kinetic energy K. If its mass is halved and its speed is multiplied by ${n}, what is its new kinetic energy?`,
            ans: `${(0.5 * n * n).toFixed(1).replace(/\.0$/, "")}K`,
            wrong: [`${n * n}K`, `${(0.5 * n).toFixed(1).replace(/\.0$/, "")}K`, `${2 * n}K`],
            explanation: `KE = ½mv². Multiplying m by ½ and v by ${n} scales KE by ½ × ${n}² = ${(0.5 * n * n).toFixed(1).replace(/\.0$/, "")}K.`
          };
        }
        return {
          type: "AP Style/Lab", topic: "Work-Energy Ratio (Frictionless Ramp)", diff: diffByRound(r),
          prompt: `AP QQT: Block A is released from height H on a frictionless ramp and reaches bottom speed v. From what height must Block B (mass ${n}m) be released to reach bottom speed ${n}v?`,
          ans: `${n * n}H (mass cancels; height scales with v²!)`,
          wrong: [`${n}H`, `${n * n * n}H`, `H / ${n}`],
          explanation: `From mgh = ½mv², mass cancels and h = v²/(2g) ∝ v². Reaching speed ${n}v requires height ${n}²H = ${n * n}H.`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 4: LINEAR MOMENTUM & IMPULSE (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "unit-4-momentum",
    { title: "Unit 4: Linear Momentum, Impulse & Collisions", course: "AP Physics 1", prefix: "P1-U4" },
    [
      { type: "Conceptual", topic: "Impulse Direction — Bounce vs. Stick", diff: "easy",
        prompt: "AP Paragraph Classic: A rubber ball and a clay ball of identical mass hit a rigid wall at the same speed. The rubber ball rebounds cleanly while the clay sticks. Which ball receives a larger impulse magnitude from the wall?",
        ans: "The rubber ball — reversing direction requires a much larger |Δv| than merely stopping",
        wrong: ["The clay ball because it loses all kinetic energy", "Both receive the same impulse", "Neither receives an impulse"],
        explanation: "Momentum is a vector! Clay: |Δp| = mv. Rubber rebounding at −v: |Δp| = m|−v − v| = 2mv (up to twice as large!)." },
      { type: "Conceptual", topic: "Airbags & Crumple Zones", diff: "easy",
        prompt: "In a car crash from 25 m/s to rest, how does a deployed airbag reduce the force on the driver?",
        ans: "It delivers the SAME total impulse Δp over a LONGER collision time Δt, reducing average force F_avg = Δp/Δt",
        wrong: ["It reduces the total change in momentum Δp", "It shortens collision time Δt", "It reverses the driver's momentum"],
        explanation: "The driver's Δp = 0 − mv₀ is fixed by the crash! Extending Δt lowers F_avg = Δp / Δt dramatically." },
      { type: "Conceptual", topic: "Elastic vs. Inelastic Conservation", diff: "easy",
        prompt: "During an isolated, perfectly INELASTIC collision where two carts collide and stick together on a frictionless track, which quantities are conserved?",
        ans: "Total linear momentum is conserved, but total kinetic energy DECREASES",
        wrong: ["Both momentum and kinetic energy are conserved", "Kinetic energy is conserved, momentum decreases", "Neither is conserved"],
        explanation: "With zero net external force, total momentum is ALWAYS conserved in every collision — only elastic collisions conserve kinetic energy!" },
      { type: "Conceptual", topic: "Center-of-Mass Velocity During Collision", diff: "medium",
        prompt: "Cart A catches up to and sticks to Cart B on a frictionless air track. How does the velocity of the two-cart system's Center of Mass (v_cm) change during the collision?",
        ans: "v_cm remains completely CONSTANT before, during, and after the collision",
        wrong: ["v_cm decreases because kinetic energy is lost", "v_cm increases when they lock together", "v_cm drops to zero"],
        explanation: "Since a_cm = ΣF_ext / M_tot = 0 on a frictionless track, internal collision forces CANNOT alter v_cm!" },
      { type: "Conceptual", topic: "Recoil Explosion Momentum & KE", diff: "medium",
        prompt: "A compressed spring between a 2 kg cart and a 6 kg cart (initially at rest) is released on a frictionless track. Compare their momentum magnitudes and kinetic energies afterward.",
        ans: "Equal momentum magnitudes, but the lighter 2 kg cart gets 3× MORE kinetic energy!",
        wrong: ["Equal kinetic energies and equal momenta", "The heavier 6 kg cart gets more momentum and more KE", "The lighter cart gets more momentum"],
        explanation: "Initial p = 0 forces p₁ = −p₂ (equal magnitudes). Using KE = p²/(2m), the 3× lighter cart receives 3× the kinetic energy!" },
      { type: "Conceptual", topic: "Equal-Mass 1D Elastic Collision", diff: "medium",
        prompt: "Billiard Ball 1 (mass m, speed 6 m/s) strikes stationary identical Billiard Ball 2 (mass m) head-on in a perfectly elastic 1D collision. What are their velocities afterward?",
        ans: "Ball 1 stops dead (0 m/s) and Ball 2 moves away at 6 m/s (complete velocity swap!)",
        wrong: ["Both move together at 3 m/s", "Ball 1 bounces back at −3 m/s and Ball 2 moves at +3 m/s", "Both move at 6 m/s"],
        explanation: "In a 1D head-on elastic collision between identical masses, the two objects cleanly exchange velocities!" },
      { type: "Conceptual", topic: "Light Ball Hits Stationary Heavy Wall/Truck", diff: "hard",
        prompt: "A tiny 0.05 kg superball moving at +10 m/s strikes a stationary 5,000 kg steel block head-on elastically. Approximately what is the superball's velocity after impact?",
        ans: "−10 m/s (rebounds at virtually full speed in the opposite direction)",
        wrong: ["0 m/s", "+10 m/s", "−5 m/s"],
        explanation: "For elastic collision with m₁ ≪ m₂: v₁f = [(m₁ − m₂)/(m₁ + m₂)]v₁ ≈ −v₁ = −10 m/s." },
      { type: "Conceptual", topic: "Open System — Sand Dropped into Rolling Cart", diff: "medium",
        prompt: "AP QQT: Rain falls vertically into a frictionless open railroad car coasting horizontally. What happens to the car's horizontal speed and horizontal momentum?",
        ans: "Horizontal momentum stays constant, so speed DECREASES as mass increases",
        wrong: ["Both speed and momentum stay constant", "Both speed and momentum decrease", "Speed stays constant while momentum increases"],
        explanation: "Vertical rain brings zero horizontal momentum (p_x = const). Since p_x = M(t)v(t) is constant and M grows, v must drop." },
      { type: "AP Style/Lab", topic: "Ballistic Pendulum Two-Stage Analysis", diff: "hard",
        prompt: "AP Style Classic: A bullet embeds into a hanging wooden block, which then swings upward to height h. Which conservation law applies to EACH stage?",
        ans: "Stage 1 (impact): Momentum ONLY (inelastic); Stage 2 (swing): Mechanical Energy ONLY (gravity slows it)",
        wrong: ["Mechanical Energy applies to both stages", "Momentum applies to both stages", "Energy during impact, Momentum during swing"],
        explanation: "NEVER equate ½mv_bullet² = (m+M)gh! Huge heat is lost during impact (use momentum first to get v_combo, THEN use ½(m+M)v_combo² = (m+M)gh)." },
      { type: "AP Style/Lab", topic: "Experimental Design — Verifying Momentum Conservation", diff: "medium",
        prompt: "AP Lab: Two carts collide on a track with two motion detectors. Students notice total momentum after impact is slightly LESS than before impact. What is the most likely experimental cause?",
        ans: "Track friction (or a slight upward tilt) exerted a net external opposing impulse during the collision",
        wrong: ["Kinetic energy was converted to heat, which destroys momentum", "The carts stuck together, violating momentum conservation", "Newton's 3rd Law fails for inelastic impacts"],
        explanation: "Internal heat loss NEVER destroys momentum! Only a net EXTERNAL impulse (like track friction or gravity along a tilted track) can change total momentum." },
      { type: "Graph/Table", topic: "F–t Graph Area Comparison", diff: "medium",
        prompt: "Two different bumpers stop identical carts from 4 m/s to rest. Bumper A exerts a tall narrow F–t spike; Bumper B exerts a low wide F–t plateau. Compare the AREAS under their F–t graphs.",
        ans: "The areas are IDENTICAL because both carts undergo the exact same Δp",
        wrong: ["Bumper A has a larger area because its peak force is higher", "Bumper B has a larger area because Δt is longer", "Cannot determine without knowing the shapes"],
        explanation: "Area under F–t = Impulse J = Δp = m(0 − 4). Same mass and same Δv guarantee equal F–t areas!" },
      { type: "Conceptual", topic: "Block on Movable Frictionless Wedge", diff: "hard",
        prompt: "A block slides from rest down a curved ramp resting on frictionless ice. Which momentum component of the block+ramp system is conserved?",
        ans: "Horizontal momentum p_x ONLY (normal force from the ice is an external vertical force!)",
        wrong: ["Both p_x and p_y are conserved", "Vertical momentum p_y only", "Neither component is conserved"],
        explanation: "Zero horizontal external force conserves p_x = 0, but vertical gravity and floor normal force change vertical momentum p_y." },
      { type: "Conceptual", topic: "2D Glancing Collision Perpendicular", diff: "medium",
        prompt: "Two identical pucks slide perpendicular to each other (one East at 4 m/s, one North at 4 m/s) and stick together. In what direction does the combined pair move?",
        ans: "45° North of East at 2√2 ≈ 2.83 m/s",
        wrong: ["45° North of East at 4.0 m/s", "Due East at 4.0 m/s", "45° North of East at 5.66 m/s"],
        explanation: "p_x = 4m, p_y = 4m → |P| = 4√2 m at 45°. Dividing by total mass 2m gives v_f = 2√2 ≈ 2.83 m/s." },
      { type: "Conceptual", topic: "Astronaut Throwing Wrench in Space", diff: "easy",
        prompt: "An astronaut floating motionless outside a space station throws a heavy tool bag directly away from the station. What happens to the astronaut?",
        ans: "She recoils toward the space station at a slower speed than the tool bag (since her mass is larger)",
        wrong: ["She stays motionless because there is no air to push against", "She moves at the exact same speed as the tool bag", "She moves away from the station"],
        explanation: "Initial momentum is zero, so m_astro v_astro = −m_bag v_bag. She recoils opposite the throw, slower in proportion to her larger mass." },
      { type: "Scaling", topic: "Elastic Energy Transfer Ratio", diff: "hard",
        prompt: "A moving cart (mass m, speed v) sticks to a stationary cart of mass 3m. What fraction of the initial kinetic energy remains after the collision?",
        ans: "1/4 (75% is lost to thermal/sound energy!)",
        wrong: ["1/2", "3/4", "1/3"],
        explanation: "v_f = mv / (4m) = v/4. Final KE = ½(4m)(v/4)² = (1/4)(½mv²). In general, fraction kept = m₁ / (m₁ + m₂)!" },
      { type: "Graph/Table", topic: "Slope of Momentum–Time Graph", diff: "easy",
        prompt: "What physical quantity equals the slope of a Momentum-versus-Time (p–t) graph at any instant?",
        ans: "The net external force ΣF acting on the object (ΣF = dp/dt)",
        wrong: ["The impulse J", "The object's acceleration a", "The kinetic energy"],
        explanation: "Newton's Second Law in momentum form is ΣF = Δp / Δt — the exact slope of a p–t graph!" },
    ],
    [
      // Gen 1: Triangular F-t impulse -> final velocity
      (r) => {
        const m = pickAt([2, 4, 5, 3, 2, 4, 6, 5, 2, 3], r);
        const fPeak = pickAt([20, 32, 40, 24, 30, 48, 36, 50, 28, 42], r);
        const dt = pickAt([4, 3, 5, 2, 4, 3, 4, 2, 5, 6], r);
        const v0 = pickAt([2, 0, 3, 4, 1, 2, 0, 5, 3, 2], r);
        const J = 0.5 * fPeak * dt;
        const vf = v0 + J / m;
        return {
          type: "Graph/Table", topic: "F–t Graph Impulse & Final Speed", diff: diffByRound(r),
          prompt: `A ${m} kg cart moving at ${v0} m/s receives a triangular force pulse peaking at ${fPeak} N over ${dt} s. What is the cart's final speed?`,
          ans: `${vf.toFixed(1)} m/s`,
          wrong: [`${(v0 + (fPeak * dt) / m).toFixed(1)} m/s`, `${(J / m).toFixed(1)} m/s`, `${(v0 + J).toFixed(1)} m/s`],
          explanation: `Triangle area gives J = ½(${dt})(${fPeak}) = ${J} N·s. Then v_f = v₀ + J/m = ${v0} + ${J}/${m} = ${vf.toFixed(1)} m/s.`
        };
      },
      // Gen 2: Wall rebound impulse magnitude |Δp| = m(v_i + v_f)
      (r) => {
        const m = pickAt([0.5, 1.0, 0.4, 2.0, 0.25, 1.5, 0.8, 0.6, 1.2, 0.2], r);
        const vi = pickAt([12, 10, 15, 8, 20, 14, 10, 15, 10, 25], r);
        const vf = pickAt([8, 10, 10, 6, 16, 10, 5, 10, 5, 20], r);
        const J = m * (vi + vf);
        return {
          type: "Numerical", topic: "Rebound Impulse Magnitude", diff: diffByRound(r),
          prompt: `A ${m} kg rubber ball hits a wall at +${vi} m/s and rebounds directly backward at −${vf} m/s. What is the magnitude of the impulse delivered by the wall?`,
          ans: `${J.toFixed(1)} N·s`,
          wrong: [`${(m * Math.abs(vi - vf) || m * 2).toFixed(1)} N·s`, `${(m * vi).toFixed(1)} N·s`, `${(0.5 * m * (vi * vi - vf * vf) || J * 2).toFixed(1)} N·s`],
          explanation: `Sign reversal adds magnitudes: |J| = m|−${vf} − ${vi}| = ${m}(${vi + vf}) = ${J.toFixed(1)} N·s.`
        };
      },
      // Gen 3: Perfectly inelastic collision final velocity
      (r) => {
        const m1 = pickAt([2, 3, 4, 5, 2, 6, 3, 4, 2, 5], r);
        const v1 = pickAt([10, 8, 6, 12, 9, 10, 14, 8, 15, 6], r);
        const m2 = pickAt([3, 5, 2, 5, 4, 4, 4, 6, 3, 5], r);
        const v2 = pickAt([0, 0, -3, 2, 0, -5, 0, -2, 0, -4], r);
        const vf = (m1 * v1 + m2 * v2) / (m1 + m2);
        return {
          type: "Numerical", topic: "1D Perfectly Inelastic Collision", diff: diffByRound(r),
          prompt: `Cart 1 (${m1} kg, ${v1} m/s) collides and sticks to Cart 2 (${m2} kg, ${v2} m/s) on a frictionless track. What is their combined velocity after impact?`,
          ans: `${vf.toFixed(2)} m/s`,
          wrong: [`${((v1 + v2) / 2).toFixed(2)} m/s`, `${((m1 * v1 - m2 * v2) / (m1 + m2) + (v2 === 0 ? 1.5 : 0)).toFixed(2)} m/s`, `${((m1 * v1) / m2).toFixed(2)} m/s`],
          explanation: `Conserve momentum: v_f = (m₁v₁ + m₂v₂)/(m₁ + m₂) = (${m1 * v1} + ${m2 * v2}) / ${m1 + m2} = ${vf.toFixed(2)} m/s.`
        };
      },
      // Gen 4: Recoil explosion v2 = -(m1*v1)/m2
      (r) => {
        const m1 = pickAt([2, 3, 4, 2, 5, 3, 6, 4, 2, 1], r);
        const m2 = pickAt([6, 9, 8, 10, 10, 6, 12, 16, 8, 5], r);
        const v1 = pickAt([9, 6, 8, 15, 6, 10, 8, 12, 12, 15], r);
        const v2 = (m1 * v1) / m2;
        return {
          type: "Numerical", topic: "Spring Recoil / Explosion", diff: diffByRound(r),
          prompt: `Two carts (${m1} kg and ${m2} kg) sit at rest with a compressed spring between them. When released, the ${m1} kg cart moves left at ${v1} m/s. What is the speed of the ${m2} kg cart to the right?`,
          ans: `${v2.toFixed(1)} m/s`,
          wrong: [`${v1.toFixed(1)} m/s`, `${((m2 * v1) / m1).toFixed(1)} m/s`, `${((m1 * v1) / (m1 + m2)).toFixed(1)} m/s`],
          explanation: `Initial momentum is 0, so m₁v₁ = m₂v₂ → v₂ = (${m1} × ${v1}) / ${m2} = ${v2.toFixed(1)} m/s.`
        };
      },
      // Gen 5: Average force F_avg = m*dv / dt (airbag / bat)
      (r) => {
        const m = pickAt([1000, 1200, 1500, 800, 2000, 1400, 1600, 900, 1800, 1100], r);
        const v = pickAt([20, 25, 16, 30, 15, 20, 25, 20, 30, 20], r);
        const dt = pickAt([0.4, 0.5, 0.2, 0.6, 0.3, 0.5, 0.4, 0.25, 0.6, 0.5], r);
        const F = (m * v) / dt;
        return {
          type: "Numerical", topic: "Impulse-Momentum Average Force", diff: diffByRound(r),
          prompt: `A ${m} kg car traveling at ${v} m/s is brought to rest by a crumple zone in ${dt} s. What is the magnitude of the average stopping force?`,
          ans: `${(F / 1000).toFixed(1)} kN`,
          wrong: [`${((m * v * dt) / 1000).toFixed(1)} kN`, `${(F / 2000).toFixed(1)} kN`, `${((F * 2) / 1000).toFixed(1)} kN`],
          explanation: `F_avg = |Δp| / Δt = (${m} × ${v}) / ${dt} = ${F.toFixed(0)} N = ${(F / 1000).toFixed(1)} kN.`
        };
      },
      // Gen 6: Ballistic pendulum height h = v_combo^2 / (2g)
      (r) => {
        const m = pickAt([0.1, 0.05, 0.2, 0.1, 0.04, 0.25, 0.1, 0.2, 0.05, 0.5], r);
        const M = pickAt([1.9, 1.95, 1.8, 0.9, 1.96, 2.25, 2.9, 3.8, 0.95, 4.5], r);
        const v0 = pickAt([100, 160, 40, 60, 200, 50, 90, 80, 120, 40], r);
        const vc = (m * v0) / (m + M);
        const h = (vc * vc) / (2 * G);
        return {
          type: "AP Style/Lab", topic: "Ballistic Pendulum Synthesis", diff: diffByRound(r),
          prompt: `A ${m} kg dart moving horizontally at ${v0} m/s embeds into a stationary ${M} kg hanging block (use g = 10 m/s²). How high does the combined block swing?`,
          ans: `${h.toFixed(2)} m`,
          wrong: [`${((v0 * v0) / (2 * G)).toFixed(1)} m`, `${(vc).toFixed(2)} m`, `${(h * 2).toFixed(2)} m`],
          explanation: `Step 1 (Momentum): v_c = ${m}(${v0})/${(m + M).toFixed(2)} = ${vc.toFixed(1)} m/s. Step 2 (Energy): h = v_c²/(2g) = ${h.toFixed(2)} m.`
        };
      },
      // Gen 7: 1D Elastic collision final speed of target v2f = 2*m1*v1 / (m1+m2)
      (r) => {
        const m1 = pickAt([2, 3, 4, 1, 5, 2, 6, 3, 4, 2], r);
        const m2 = pickAt([2, 1, 4, 3, 5, 6, 2, 5, 2, 8], r);
        const v1 = pickAt([8, 10, 12, 16, 6, 12, 8, 16, 9, 15], r);
        const v2f = (2 * m1 * v1) / (m1 + m2);
        return {
          type: "Numerical", topic: "1D Elastic Collision", diff: diffByRound(r),
          prompt: `Cart 1 (${m1} kg, ${v1} m/s) hits stationary Cart 2 (${m2} kg) head-on in a perfectly ELASTIC collision. What is Cart 2's speed right after impact?`,
          ans: `${v2f.toFixed(1)} m/s`,
          wrong: [`${((m1 * v1) / (m1 + m2)).toFixed(1)} m/s`, `${v1.toFixed(1)} m/s`, `${(((m1 - m2) * v1) / (m1 + m2) + (m1 === m2 ? 2 : 0)).toFixed(1)} m/s`],
          explanation: `For a stationary target in a 1D elastic collision: v₂f = [2m₁/(m₁ + m₂)]v₁ = ${v2f.toFixed(1)} m/s.`
        };
      },
      // Gen 8: 2D Perpendicular sticky collision speed
      (r) => {
        const m = pickAt([2, 3, 4, 5, 2, 4, 3, 6, 5, 2], r);
        const v1 = pickAt([6, 8, 6, 12, 9, 8, 12, 6, 10, 15], r);
        const v2 = pickAt([8, 6, 8, 16, 12, 15, 5, 8, 24, 20], r);
        const vf = Math.hypot(m * v1, m * v2) / (2 * m);
        return {
          type: "Numerical", topic: "2D Perpendicular Collision", diff: diffByRound(r),
          prompt: `Two identical ${m} kg pucks collide and stick together: Puck 1 travels East at ${v1} m/s and Puck 2 travels North at ${v2} m/s. What is their combined speed afterward?`,
          ans: `${vf.toFixed(1)} m/s`,
          wrong: [`${((v1 + v2) / 2).toFixed(1)} m/s`, `${(vf * 2).toFixed(1)} m/s`, `${Math.abs(v1 - v2).toFixed(1)} m/s`],
          explanation: `|P| = √(p_x² + p_y²) = m√(${v1}² + ${v2}²). Dividing by total mass 2m gives v_f = √(${v1}² + ${v2}²)/2 = ${vf.toFixed(1)} m/s.`
        };
      },
      // Gen 9: Center-of-mass velocity & KE lost fraction scaling
      (r) => {
        const k = pickAt([2, 3, 4, 5, 6, 2, 3, 4, 5, 7], r);
        if (r % 2 === 0) {
          const pct = Math.round((k / (1 + k)) * 100);
          return {
            type: "Scaling", topic: "Inelastic Kinetic Energy Lost Fraction", diff: diffByRound(r),
            prompt: `A moving cart of mass m collides and sticks to a stationary cart of mass ${k}m on a frictionless track. What percentage of the initial kinetic energy is converted to thermal energy?`,
            ans: `${pct}%`,
            wrong: [`${100 - pct}%`, "50%", "0%"],
            explanation: `Fraction of KE kept = m/(m + ${k}m) = 1/${k + 1}, so fraction LOST = ${k}/${k + 1} ≈ ${pct}%!`
          };
        }
        const vcm = (1 * 12) / (1 + k);
        return {
          type: "Numerical", topic: "Open Cart + Falling Sand", diff: diffByRound(r),
          prompt: `A 1 kg rolling cart glides at 12 m/s when ${k} kg of sand drops vertically into it. What is the cart's final speed?`,
          ans: `${vcm.toFixed(2)} m/s`,
          wrong: ["12.00 m/s", `${(12 / k).toFixed(2)} m/s`, `${(12 * (1 + k)).toFixed(1)} m/s`],
          explanation: `Horizontal momentum is conserved: 1(12) = (1 + ${k})v_f → v_f = 12 / ${1 + k} = ${vcm.toFixed(2)} m/s.`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 5: TORQUE & ROTATIONAL DYNAMICS (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "unit-5-torque",
    { title: "Unit 5: Torque, Rotational Inertia & Static Equilibrium", course: "AP Physics 1", prefix: "P1-U5" },
    [
      { type: "Conceptual", topic: "Angular vs. Linear Speed on Rigid Disk", diff: "easy",
        prompt: "Two ladybugs sit on a spinning turntable: Bug A is halfway out (R/2) and Bug B is at the rim (R). Compare their angular speeds ω and linear speeds v.",
        ans: "Same angular speed ω, but Bug B at the rim has TWICE the linear speed v",
        wrong: ["Same linear speed v, but Bug B has twice the ω", "Bug B has twice the ω and twice the v", "Both have identical ω and identical v"],
        explanation: "Every point on a rigid rotating body shares the same ω, while tangential speed v = rω scales directly with distance r from the center." },
      { type: "Conceptual", topic: "Torque Lever Arm & Line of Action", diff: "easy",
        prompt: "You push on a heavy door with force F. Which push produces ZERO torque about the door's hinges?",
        ans: "Pushing straight radially toward (or away from) the hinges (θ = 0° or 180°)",
        wrong: ["Pushing perpendicularly at the middle of the door", "Pushing at 45° near the handle", "Pushing perpendicularly at the handle"],
        explanation: "Torque τ = rF sin θ vanishes whenever the line of action passes directly through the pivot (sin 0° = 0)." },
      { type: "Conceptual", topic: "Rotational Inertia Mass Distribution", diff: "easy",
        prompt: "A hollow hoop and a solid disk have the EXACT SAME mass M and radius R. If the same net torque τ is applied to both, which achieves greater angular acceleration α?",
        ans: "The solid disk — its mass sits closer to the axis, giving half the rotational inertia (½MR² vs. MR²)",
        wrong: ["The hollow hoop because its mass has a larger lever arm", "Both have the same α because M and R are equal", "Cannot tell without knowing the torque direction"],
        explanation: "From α = τ / I, smaller rotational inertia I yields greater angular acceleration! Disk (½MR²) accelerates twice as fast as Hoop (MR²)." },
      { type: "Conceptual", topic: "Static Equilibrium Pivot Choice", diff: "medium",
        prompt: "When solving a static equilibrium problem (like a cantilever beam attached to a wall hinge with a cable), why is choosing the WALL HINGE as your torque pivot so effective?",
        ans: "Unknown hinge reaction forces pass through that pivot (r = 0), eliminating them from Στ = 0!",
        wrong: ["Torque is only conserved about physical hinges", "Gravity produces zero torque about the hinge", "Cable tension disappears at the hinge"],
        explanation: "For an object in static equilibrium (Στ = 0 about ANY axis!), picking the pivot where unknown forces act drops them out immediately." },
      { type: "Conceptual", topic: "Massive Pulley Unequal Tensions", diff: "hard",
        prompt: "AP Exam Favorite: In an Atwood machine with a MASSIVE rotating pulley (I = ½MR²) that turns clockwise without slipping, how do the two rope tensions T_right (heavier side) and T_left compare?",
        ans: "T_right > T_left — a net clockwise torque (T_right − T_left)R is required to give the pulley angular acceleration α!",
        wrong: ["T_right = T_left always for a single string", "T_left > T_right", "T_right = m_right g"],
        explanation: "Tensions on both sides of a pulley are ONLY equal when the pulley is massless! A massive pulley requires net torque τ = (T_right − T_left)R = Iα > 0." },
      { type: "Conceptual", topic: "Parallel-Axis Theorem Minimum Inertia", diff: "medium",
        prompt: "According to the Parallel-Axis Theorem (I = I_cm + Md²), moving the rotation axis away from the center of mass ALWAYS:",
        ans: "Increases rotational inertia I by Md²",
        wrong: ["Decreases rotational inertia I", "Leaves I unchanged", "Increases I only if d > L/2"],
        explanation: "Because Md² > 0 for every shift d ≠ 0, the center-of-mass axis always has the minimum possible rotational inertia." },
      { type: "Conceptual", topic: "Hinged Falling Rod Tip Acceleration", diff: "hard",
        prompt: "A uniform horizontal rod is hinged at one end and released from rest. Immediately upon release, how does the downward linear acceleration of its FAR TIP compare to g?",
        ans: "1.5g — the far tip actually accelerates downward FASTER than free fall!",
        wrong: ["Equal to g", "0.5g", "0.75g"],
        explanation: "τ = mg(L/2) and I_end = ⅓mL² → α = 3g/(2L). Therefore tip acceleration a_tip = αL = 1.5g > g!" },
      { type: "Conceptual", topic: "Direction of Static Friction Rolling Down Ramp", diff: "hard",
        prompt: "A solid cylinder rolls DOWN an inclined plane from rest without slipping. In which direction does the static friction force from the ramp point?",
        ans: "UP the ramp (opposing sliding and providing the forward-rolling torque about the CM!)",
        wrong: ["Down the ramp", "Zero — friction isn't needed for rolling", "Perpendicular to the ramp"],
        explanation: "Gravity acts through the CM (zero torque about CM!). Static friction MUST point UP the ramp to produce the torque that spins the cylinder forward." },
      { type: "Conceptual", topic: "Leaning Ladder Wall Frictionless", diff: "medium",
        prompt: "A uniform ladder leans at angle θ against a frictionless wall on a rough floor. If you double the ladder's mass while keeping angle θ constant, what happens to the minimum friction coefficient μ_min required to prevent slipping?",
        ans: "Unchanged — μ_min = 1 / (2 tan θ) is completely independent of mass and length!",
        wrong: ["Doubles", "Halves", "Quadruples"],
        explanation: "Both gravity's torque and the floor's normal force scale linearly with mass m, so m cancels out cleanly." },
      { type: "AP Style/Lab", topic: "Experimental Design — Measuring Pulley Inertia I", diff: "hard",
        prompt: "AP Style (2022/2025): A hanging mass m unwinds string wrapped around a wheel of radius R. Students measure angular acceleration α for several known torques τ = rT and plot τ vs. α. What does the slope equal?",
        ans: "The wheel's rotational inertia I (plus any friction torque appears as the y-intercept!)",
        wrong: ["1 / I", "The wheel's mass M", "Linear acceleration a"],
        explanation: "From τ_applied − τ_f = Iα → τ_applied = Iα + τ_f, a plot of τ vs. α has slope = I and vertical intercept = τ_f!" },
      { type: "Scaling", topic: "Disk Inertia Scaling (Mass & Radius)", diff: "easy",
        prompt: "Disk B has the same mass M as Disk A, but TWICE the radius (2R). How does Disk B's rotational inertia I_B compare to I_A?",
        ans: "4 I_A (rotational inertia scales with R²)",
        wrong: ["2 I_A", "8 I_A", "I_A / 4"],
        explanation: "For a solid disk, I = ½MR² ∝ R². Doubling radius multiplies I by 2² = 4." },
      { type: "Scaling", topic: "Uniform Disk Cut from Same Sheet (Constant Thickness)", diff: "hard",
        prompt: "Two solid disks are cut from the SAME sheet of uniform plywood (same density & thickness). Disk B has radius 2R and Disk A has radius R. What is the ratio I_B / I_A?",
        ans: "16 (mass scales with area R² → 4M, AND R² adds another 4× → 16!)",
        wrong: ["4", "8", "2"],
        explanation: "Watch the classic AP trap! Same sheet means M ∝ πR² (4× mass), so I = ½MR² ∝ R⁴ → 2⁴ = 16!" },
      { type: "Graph/Table", topic: "Area Under α–t Graph", diff: "easy",
        prompt: "What physical quantity equals the area under an angular acceleration-versus-time (α–t) graph?",
        ans: "Change in angular velocity Δω",
        wrong: ["Angular displacement Δθ", "Net torque τ", "Rotational inertia I"],
        explanation: "Just like a–t area gives Δv, α–t area gives Δω (and ω–t area gives angular displacement Δθ!)." },
      { type: "Conceptual", topic: "Yo-Yo Unwinding Linear Acceleration", diff: "medium",
        prompt: "A uniform solid disk yo-yo (I = ½mR²) unwinds straight downward from a vertical string. What is its downward linear acceleration?",
        ans: "(2/3)g ≈ 6.67 m/s² (tension supports mg/3 while providing torque)",
        wrong: ["g = 10 m/s²", "(1/2)g = 5.0 m/s²", "(1/3)g = 3.33 m/s²"],
        explanation: "From mg − T = ma and TR = (½mR²)(a/R) → T = ½ma. Substituting gives mg = 1.5ma → a = (2/3)g!" },
      { type: "Conceptual", topic: "Seesaw Equilibrium Shift", diff: "easy",
        prompt: "A 40 kg child sits 2.0 m left of a seesaw fulcrum. Where must a 20 kg child sit on the right side to balance the seesaw?",
        ans: "4.0 m right of the fulcrum (half the weight requires twice the lever arm)",
        wrong: ["1.0 m right", "2.0 m right", "3.0 m right"],
        explanation: "Στ = 0: m₁d₁ = m₂d₂ → (40)(2.0) = (20)d₂ → d₂ = 4.0 m." },
      { type: "Conceptual", topic: "Zero Net Force ≠ Zero Net Torque", diff: "medium",
        prompt: "Two equal-magnitude forces (10 N up at the right end, 10 N down at the left end) act on a free uniform rod. What is the rod's resulting motion?",
        ans: "Its center of mass stays put (ΣF = 0), while the rod angularly accelerates counterclockwise (Στ ≠ 0)!",
        wrong: ["It stays completely at rest because ΣF = 0", "It translates upward without rotating", "It rotates at constant angular velocity"],
        explanation: "A force couple has ΣF = 0 (zero CM acceleration) but non-zero net torque τ = FL causing angular acceleration α = τ/I." },
    ],
    [
      // Gen 1: Torque τ = r F sin θ
      (r) => {
        const len = pickAt([0.4, 0.5, 0.6, 0.8, 1.0, 0.5, 0.4, 0.75, 0.6, 1.2], r);
        const F = pickAt([50, 40, 60, 25, 30, 80, 100, 40, 50, 20], r);
        const ang = pickAt([30, 90, 30, 37, 53, 30, 90, 30, 60, 90], r);
        const tau = len * F * Math.sin((ang * Math.PI) / 180);
        return {
          type: "Numerical", topic: "Torque Calculation (τ = rF sin θ)", diff: diffByRound(r),
          prompt: `You pull on a ${len} m wrench with a ${F} N force angled at ${ang}° to the wrench handle. What torque magnitude do you apply to the bolt?`,
          ans: `${tau.toFixed(1)} N·m`,
          wrong: [`${(len * F).toFixed(1)} N·m`, `${(len * F * Math.cos((ang * Math.PI) / 180) || tau * 0.5).toFixed(1)} N·m`, `${(F / len).toFixed(1)} N·m`],
          explanation: `τ = rF sin θ = (${len})(${F})sin(${ang}°) = ${tau.toFixed(1)} N·m.`
        };
      },
      // Gen 2: Rotational kinematics ω = ω0 + αt and Δθ = ω0 t + ½αt²
      (r) => {
        const w0 = pickAt([0, 2, 4, 6, 0, 3, 5, 2, 8, 4], r);
        const alpha = pickAt([2, 3, 4, 2, 5, 4, 2, 6, 3, 5], r);
        const t = pickAt([4, 3, 5, 6, 4, 5, 4, 3, 2, 4], r);
        const dth = w0 * t + 0.5 * alpha * t * t;
        return {
          type: "Numerical", topic: "Rotational Kinematics (Δθ)", diff: diffByRound(r),
          prompt: `A wheel initially spinning at ${w0} rad/s accelerates uniformly at ${alpha} rad/s² for ${t} s. Through what total angle Δθ (in radians) does it rotate?`,
          ans: `${dth.toFixed(1)} rad`,
          wrong: [`${(w0 + alpha * t).toFixed(1)} rad`, `${(w0 * t + alpha * t * t).toFixed(1)} rad`, `${(0.5 * alpha * t * t + (w0 === 0 ? 4 : 0)).toFixed(1)} rad`],
          explanation: `Δθ = ω₀t + ½αt² = (${w0})(${t}) + ½(${alpha})(${t})² = ${dth.toFixed(1)} rad.`
        };
      },
      // Gen 3: Seesaw balance m1*d1 = m2*d2
      (r) => {
        const m1 = pickAt([30, 40, 25, 50, 36, 45, 60, 24, 32, 48], r);
        const d1 = pickAt([2.0, 1.5, 2.4, 1.8, 2.5, 2.0, 1.5, 3.0, 2.5, 1.5], r);
        const m2 = pickAt([20, 30, 30, 45, 30, 30, 45, 36, 40, 36], r);
        const d2 = (m1 * d1) / m2;
        return {
          type: "Numerical", topic: "Static Equilibrium Seesaw", diff: diffByRound(r),
          prompt: `A ${m1} kg student sits ${d1} m left of a balanced seesaw pivot. How far right of the pivot must a ${m2} kg student sit to keep the beam level?`,
          ans: `${d2.toFixed(2)} m`,
          wrong: [`${((m2 * d1) / m1).toFixed(2)} m`, `${d1.toFixed(2)} m`, `${(d2 * 0.5).toFixed(2)} m`],
          explanation: `Στ = 0 gives m₁d₁ = m₂d₂ → d₂ = (${m1} × ${d1}) / ${m2} = ${d2.toFixed(2)} m.`
        };
      },
      // Gen 4: Newton's 2nd Law for rotation α = τ / I (disk vs hoop)
      (r) => {
        const M = pickAt([4, 6, 8, 2, 10, 4, 6, 8, 12, 5], r);
        const R = pickAt([0.5, 0.5, 1.0, 0.5, 0.4, 1.0, 0.5, 0.5, 0.5, 0.4], r);
        const tau = pickAt([5, 6, 16, 4, 8, 12, 9, 10, 18, 6], r);
        const isDisk = r % 2 === 0;
        const I = (isDisk ? 0.5 : 1.0) * M * R * R;
        const alpha = tau / I;
        return {
          type: "Numerical", topic: "Rotational 2nd Law (τ = Iα)", diff: diffByRound(r),
          prompt: `A net torque of ${tau} N·m acts on a ${M} kg ${isDisk ? "solid disk (I = ½MR²)" : "thin hoop (I = MR²)"} of radius ${R} m. What is its angular acceleration?`,
          ans: `${alpha.toFixed(1)} rad/s²`,
          wrong: [`${(alpha * (isDisk ? 0.5 : 2)).toFixed(1)} rad/s²`, `${(tau / M).toFixed(1)} rad/s²`, `${(tau * I).toFixed(1)} rad/s²`],
          explanation: `I = ${isDisk ? "½" : ""}(${M})(${R})² = ${I.toFixed(2)} kg·m². Then α = τ / I = ${tau} / ${I.toFixed(2)} = ${alpha.toFixed(1)} rad/s².`
        };
      },
      // Gen 5: Massive pulley + hanging block a = mg / (m + ½M)
      (r) => {
        const M = pickAt([4, 6, 8, 2, 10, 4, 6, 8, 12, 6], r);
        const m = pickAt([2, 3, 4, 4, 5, 6, 2, 6, 4, 7], r);
        const a = (m * G) / (m + 0.5 * M);
        return {
          type: "AP Style/Lab", topic: "Massive Pulley Atwood Acceleration", diff: diffByRound(r),
          prompt: `A ${m} kg block hangs from a cord wrapped around a solid-disk pulley of mass ${M} kg (I = ½MR²). Using g = 10 m/s², what is the block's downward acceleration?`,
          ans: `${a.toFixed(2)} m/s²`,
          wrong: [`${G.toFixed(2)} m/s²`, `${((m * G) / (m + M)).toFixed(2)} m/s²`, `${((m * G) / (0.5 * M)).toFixed(2)} m/s²`],
          explanation: `Combining mg − T = ma and TR = (½MR²)(a/R) gives a = mg / (m + ½M) = ${m * G} / ${m + 0.5 * M} = ${a.toFixed(2)} m/s².`
        };
      },
      // Gen 6: Parallel-axis theorem I = I_cm + Md^2
      (r) => {
        const M = pickAt([3, 6, 2, 4, 6, 3, 5, 2, 4, 6], r);
        const L = pickAt([2.0, 2.0, 3.0, 2.0, 1.0, 2.0, 2.0, 2.0, 3.0, 2.0], r);
        const d = pickAt([0.5, 1.0, 0.5, 0.5, 0.5, 1.0, 0.4, 0.5, 1.0, 0.5], r);
        const iCm = (M * L * L) / 12;
        const iTot = iCm + M * d * d;
        return {
          type: "Numerical", topic: "Parallel-Axis Theorem (I = I_cm + Md²)", diff: diffByRound(r),
          prompt: `A uniform ${M} kg rod of length ${L} m (I_cm = ML²/12) is pivoted at a distance d = ${d} m from its center. What is its rotational inertia about this shifted axis?`,
          ans: `${iTot.toFixed(2)} kg·m²`,
          wrong: [`${iCm.toFixed(2)} kg·m²`, `${(M * d * d).toFixed(2)} kg·m²`, `${(iCm + M * d).toFixed(2)} kg·m²`],
          explanation: `I = I_cm + Md² = ${iCm.toFixed(2)} + ${M}(${d})² = ${iTot.toFixed(2)} kg·m².`
        };
      },
      // Gen 7: Leaning ladder min friction mu = 1/(2 tan theta)
      (r) => {
        const ang = pickAt([45, 53, 60, 37, 50, 63, 40, 55, 65, 35], r);
        const mu = 1 / (2 * Math.tan((ang * Math.PI) / 180));
        return {
          type: "Numerical", topic: "Leaning Ladder Static Equilibrium", diff: diffByRound(r),
          prompt: `A uniform ladder leans at ${ang}° above a rough floor against a smooth (frictionless) vertical wall. What is the minimum static friction coefficient μ_s needed to keep it from slipping?`,
          ans: `${mu.toFixed(2)}`,
          wrong: [`${(mu * 2).toFixed(2)}`, `${Math.tan((ang * Math.PI) / 180).toFixed(2)}`, `${(0.5 * Math.tan((ang * Math.PI) / 180)).toFixed(2)}`],
          explanation: `Taking torque about the floor contact gives μ_min = 1 / (2 tan ${ang}°) = ${mu.toFixed(2)}.`
        };
      },
      // Gen 8: Cantilever beam cable tension T = (0.5 m_b + m_s)g / sin(theta)
      (r) => {
        const mB = pickAt([10, 20, 12, 16, 8, 14, 18, 24, 10, 20], r);
        const mS = pickAt([10, 15, 20, 12, 16, 10, 15, 8, 25, 20], r);
        const ang = pickAt([30, 30, 37, 53, 45, 30, 45, 30, 53, 60], r);
        const T = ((0.5 * mB + mS) * G) / Math.sin((ang * Math.PI) / 180);
        return {
          type: "Numerical", topic: "Cantilever Beam + Cable Tension", diff: diffByRound(r),
          prompt: `A uniform horizontal ${mB} kg beam is hinged to a wall and holds a ${mS} kg sign at its far tip. A cable from the tip meets the beam at ${ang}° (use g = 10 m/s²). What is the cable tension?`,
          ans: `${T.toFixed(0)} N`,
          wrong: [`${(((mB + mS) * G) / Math.sin((ang * Math.PI) / 180)).toFixed(0)} N`, `${((0.5 * mB + mS) * G).toFixed(0)} N`, `${(T * 0.5).toFixed(0)} N`],
          explanation: `Torque about the wall hinge: (T sin θ)L = m_beam g(L/2) + m_sign gL → T = (${0.5 * mB + mS} × 10) / sin(${ang}°) = ${T.toFixed(0)} N.`
        };
      },
      // Gen 9: Turntable rim linear speed & centripetal accel
      (r) => {
        const w = pickAt([2, 3, 4, 5, 6, 2.5, 3.5, 4.5, 8, 10], r);
        const rad = pickAt([0.5, 0.8, 1.0, 0.6, 0.4, 1.2, 0.6, 0.8, 0.5, 0.3], r);
        const v = w * rad;
        const ac = w * w * rad;
        return {
          type: "Numerical", topic: "Tangential Speed & Centripetal Accel", diff: diffByRound(r),
          prompt: `A turntable spins steadily at ω = ${w} rad/s. A coin rests at radius r = ${rad} m from the center. What is the coin's centripetal acceleration?`,
          ans: `${ac.toFixed(1)} m/s²`,
          wrong: [`${v.toFixed(1)} m/s²`, `${(w * rad * rad).toFixed(1)} m/s²`, `${(ac * 0.5).toFixed(1)} m/s²`],
          explanation: `Use a_c = ω²r = (${w})²(${rad}) = ${ac.toFixed(1)} m/s² (tangential speed is v = ωr = ${v.toFixed(1)} m/s).`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 6: ROTATIONAL ENERGY & ANGULAR MOMENTUM (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "unit-6-rotenergy",
    { title: "Unit 6: Rolling Energy, Angular Momentum & Orbits", course: "AP Physics 1", prefix: "P1-U6" },
    [
      { type: "Conceptual", topic: "Ramp Race — Sphere vs. Disk vs. Hoop", diff: "easy",
        prompt: "AP Classic: A solid sphere (I = 2/5 mR²), solid disk (½mR²), and hollow hoop (mR²) roll from rest down the same ramp without slipping. In what order do they reach the bottom?",
        ans: "1st: Solid Sphere, 2nd: Solid Disk, 3rd: Hollow Hoop (smallest shape factor c wins!)",
        wrong: ["All tie because mass and radius cancel", "1st: Hollow Hoop, 2nd: Disk, 3rd: Sphere", "Depends on which one is heaviest"],
        explanation: "From mgh = ½(1 + c)mv², speed is v = √[2gh/(1+c)]. Smaller c puts MORE energy into translation and less into spinning — independent of M and R!" },
      { type: "Conceptual", topic: "Frictionless Slide vs. Pure Rolling", diff: "easy",
        prompt: "A frictionless ice cube and a solid ball are released together from the top of an incline. Which reaches the bottom first, and why?",
        ans: "The frictionless ice cube — 100% of its mgh becomes translational KE, whereas the ball splits mgh into K_trans + K_rot",
        wrong: ["The rolling ball because rolling has less drag", "They tie because gravity pulls both equally", "The rolling ball if it has larger mass"],
        explanation: "Rolling diverts part of mgh into rotational kinetic energy ½Iω², reducing translational speed v = √(2gh / (1 + c)) < √(2gh)." },
      { type: "Conceptual", topic: "Ice Skater Pulling Arms In", diff: "easy",
        prompt: "A spinning figure skater pulls her arms tightly inward on frictionless ice. What happens to her angular momentum L, angular velocity ω, and rotational kinetic energy K_rot?",
        ans: "L stays constant, ω INCREASES, and K_rot INCREASES (her muscles do positive internal work!)",
        wrong: ["L, ω, and K_rot all stay constant", "L increases, ω increases, K_rot stays constant", "L stays constant, ω increases, K_rot decreases"],
        explanation: "Zero external torque keeps L = Iω constant. Shrinking I boosts ω, and K_rot = L²/(2I) INCREASES because her arms pull inward against centripetal tension!" },
      { type: "Conceptual", topic: "Bug Walking Outward on Spinning Disk", diff: "medium",
        prompt: "AP Style: A bug walks radially OUTWARD from the center toward the rim of a freely spinning frictionless turntable. What happens to L and K_rot of the turntable+bug system?",
        ans: "L stays constant; K_rot DECREASES (I increases so ω drops)",
        wrong: ["Both L and K_rot stay constant", "L increases and K_rot decreases", "L stays constant and K_rot increases"],
        explanation: "With no external torque, L is conserved. Walking outward raises I, so K_rot = L²/(2I) decreases." },
      { type: "Conceptual", topic: "Clay Dropped Onto Spinning Disk", diff: "medium",
        prompt: "A lump of clay drops vertically onto the outer rim of a freely spinning turntable and sticks. Which quantity is conserved during this rotational collision?",
        ans: "Angular momentum L ONLY (rotational kinetic energy decreases in this inelastic impact)",
        wrong: ["Both L and rotational kinetic energy", "Rotational kinetic energy only", "Linear momentum only"],
        explanation: "Vertical drop adds zero torque about the vertical spin axis → L is conserved, while sticking is inelastic so K_rot drops!" },
      { type: "Conceptual", topic: "Dart Hits Pivoted Rod — Linear vs. Angular Momentum", diff: "hard",
        prompt: "AP Exam Favorite: A clay dart moving horizontally strikes and sticks to the bottom tip of a hanging rod pivoted at its top hinge. Why is ANGULAR momentum about the hinge conserved while LINEAR momentum is NOT?",
        ans: "The hinge exerts an external horizontal force (changing linear p), but at r = 0 it produces ZERO torque about the hinge!",
        wrong: ["Both linear and angular momentum are conserved", "Gravity cancels the hinge force", "Angular momentum is always conserved even with external torques"],
        explanation: "Pin-hinge forces act AT the pivot (lever arm = 0), so external torque τ_hinge = 0 → L_initial = mvr is strictly conserved!" },
      { type: "Conceptual", topic: "Rolling Loop-the-Loop (2.7R vs 2.5R)", diff: "hard",
        prompt: "To complete a vertical circular loop of radius R without losing contact, a frictionless sliding block needs h = 2.5R. What minimum height does a rolling solid sphere (I = 2/5 mR²) need?",
        ans: "2.7R (needs extra 0.2R for rotational KE at the top)",
        wrong: ["2.5R (same as sliding)", "2.0R", "3.0R"],
        explanation: "mgh = mg(2R) + ½(1 + 2/5)m(gR) = 2.7mgR → h_min = 2.7R (and a hollow hoop needs 3.0R!)." },
      { type: "Conceptual", topic: "Kepler's 2nd Law (Elliptical Orbit)", diff: "easy",
        prompt: "A comet travels in an elliptical orbit around the Sun. Why does the comet move fastest at perihelion (closest approach) and slowest at aphelion?",
        ans: "Gravity points straight toward the Sun (zero torque!), conserving angular momentum L = mrv",
        wrong: ["Solar wind pushes it faster near the Sun", "Orbital radius r does not affect speed", "Kepler's 2nd law violates energy conservation"],
        explanation: "Central gravitational force exerts zero torque about the Sun → L = mrv = constant → smaller r forces larger v!" },
      { type: "Conceptual", topic: "Rolling Up a Ramp — Does Static Friction Do Work?", diff: "hard",
        prompt: "A bowling ball rolls smoothly UP a ramp without slipping. How much work does static friction do on the ball?",
        ans: "0 J — the instantaneous contact point at the bottom of the ball has zero velocity!",
        wrong: ["Negative work, turning kinetic energy into heat", "Positive work pushing it up the ramp", "−μ_s mgd cos θ"],
        explanation: "During pure rolling without slipping, the contact point is momentarily at rest (v_contact = 0), so static friction does ZERO work and total mechanical energy is conserved!" },
      { type: "Graph/Table", topic: "Area Under Torque–Time (τ–t) Graph", diff: "easy",
        prompt: "What physical quantity equals the area under a net Torque-versus-Time (τ–t) graph?",
        ans: "Angular impulse ΔL = I(ω_f − ω₀)",
        wrong: ["Rotational work ΔK_rot", "Angular displacement Δθ", "Average angular acceleration"],
        explanation: "By τ_net = ΔL / Δt, the area under τ–t equals angular impulse ΔL." },
      { type: "AP Style/Lab", topic: "Experimental Design — Measuring Shape Factor c", diff: "hard",
        prompt: "AP Lab: Students roll an unknown cylinder down a ramp of height h and measure its bottom speed v. They plot v² vs. h and obtain a slope of (4/3)g. What shape is the cylinder?",
        ans: "A solid disk/cylinder (since slope = 2g/(1 + c) = 4g/3 → c = ½!)",
        wrong: ["A hollow hoop (c = 1)", "A solid sphere (c = 2/5)", "A frictionless block (c = 0)"],
        explanation: "From mgh = ½(1 + c)mv², v² = [2g/(1 + c)]h. Setting 2/(1+c) = 4/3 gives 1 + c = 1.5 → c = ½ (solid disk)!" },
      { type: "Scaling", topic: "Rotational KE Ratio in Skater Spin-Up", diff: "medium",
        prompt: "A spinning diver tucks tightly, cutting her rotational inertia from I to I/3. By what factor does her rotational kinetic energy K_rot change?",
        ans: "Increases by a factor of 3 (K_rot = L² / (2I) ∝ 1/I)",
        wrong: ["Stays the same", "Increases by a factor of 9", "Decreases by a factor of 3"],
        explanation: "L is constant while I drops by 3×, so ω triples and K_rot = ½(I/3)(3ω)² = 3 K_initial!" },
      { type: "Conceptual", topic: "Translational vs. Rotational KE Fraction (Solid Disk)", diff: "medium",
        prompt: "A uniform solid disk (I = ½mR²) rolls across a flat floor without slipping. What fraction of its total kinetic energy is ROTATIONAL?",
        ans: "1/3 (K_trans = ½mv², K_rot = ¼mv², total = ¾mv²)",
        wrong: ["1/2", "1/4", "2/3"],
        explanation: "K_rot / K_tot = c / (1 + c) = 0.5 / 1.5 = 1/3! (For a hollow hoop it is 1/2; for a solid sphere it is 2/7.)" },
      { type: "Conceptual", topic: "Point Mass Angular Momentum L = mvr sin θ", diff: "medium",
        prompt: "A hockey puck slides in a STRAIGHT LINE at constant speed v along a line that passes perpendicular distance d from a fixed origin O. What is its angular momentum about O?",
        ans: "Constant value L = mvd (even straight-line motion has constant angular momentum about an off-line point!)",
        wrong: ["Zero because it is not moving in a circle", "Increasing linearly with time", "Decreasing as it moves past O"],
        explanation: "L = mvr⊥ = mvd where perpendicular distance d from the path to origin O never changes!" },
    ],
    [
      // Gen 1: Rolling ramp bottom speed v = sqrt(2gh / (1+c))
      (r) => {
        const shapes = [
          { name: "solid sphere (c = 2/5)", c: 0.4 },
          { name: "solid disk (c = 1/2)", c: 0.5 },
          { name: "hollow hoop (c = 1)", c: 1.0 },
        ];
        const sh = pickAt(shapes, r);
        const h = pickAt([3.5, 4.5, 6.0, 7.0, 9.0, 10.0, 5.0, 8.0, 12.0, 4.0], r);
        const v = Math.sqrt((2 * G * h) / (1 + sh.c));
        return {
          type: "Numerical", topic: "Rolling Down a Ramp Speed", diff: diffByRound(r),
          prompt: `A ${sh.name} rolls without slipping from rest down a ramp of vertical height ${h} m (use g = 10 m/s²). What is its center-of-mass speed at the bottom?`,
          ans: `${v.toFixed(2)} m/s`,
          wrong: [`${Math.sqrt(2 * G * h).toFixed(2)} m/s`, `${(v * 0.7).toFixed(2)} m/s`, `${((2 * G * h) / (1 + sh.c)).toFixed(1)} m/s`],
          explanation: `mgh = ½(1 + c)mv² → v = √[2gh / (1 + ${sh.c})] = √(${2 * G * h} / ${(1 + sh.c).toFixed(1)}) = ${v.toFixed(2)} m/s.`
        };
      },
      // Gen 2: Skater spin-up I1*w1 = I2*w2
      (r) => {
        const I1 = pickAt([6, 8, 9, 10, 12, 5, 7.5, 6, 9, 12], r);
        const w1 = pickAt([2, 3, 2, 1.5, 2, 4, 2, 3, 4, 2.5], r);
        const I2 = pickAt([2, 4, 3, 2.5, 3, 2, 2.5, 1.5, 3, 4], r);
        const w2 = (I1 * w1) / I2;
        return {
          type: "Numerical", topic: "Angular Momentum Conservation (I₁ω₁ = I₂ω₂)", diff: diffByRound(r),
          prompt: `A spinning skater has rotational inertia ${I1} kg·m² at ${w1} rad/s, then pulls her arms in to reduce her inertia to ${I2} kg·m². What is her new angular velocity?`,
          ans: `${w2.toFixed(1)} rad/s`,
          wrong: [`${((I2 * w1) / I1).toFixed(1)} rad/s`, `${(w1 * Math.sqrt(I1 / I2)).toFixed(1)} rad/s`, `${(I1 * w1).toFixed(1)} rad/s`],
          explanation: `Conserve angular momentum: I₁ω₁ = I₂ω₂ → ω₂ = (${I1} × ${w1}) / ${I2} = ${w2.toFixed(1)} rad/s.`
        };
      },
      // Gen 3: Clay dropped onto spinning disk rim
      (r) => {
        const M = pickAt([4, 6, 8, 2, 4, 6, 10, 8, 4, 6], r);
        const mClay = pickAt([1, 3, 2, 1, 2, 1.5, 2.5, 4, 4, 3], r);
        const w0 = pickAt([6, 8, 9, 10, 12, 6, 8, 10, 15, 12], r);
        // I1 = 0.5 M R^2, I2 = (0.5 M + mClay) R^2 -> R^2 cancels!
        const wf = (0.5 * M * w0) / (0.5 * M + mClay);
        return {
          type: "AP Style/Lab", topic: "Clay Dropped on Spinning Disk", diff: diffByRound(r),
          prompt: `A solid disk (mass ${M} kg, I = ½MR²) spins freely at ${w0} rad/s. A ${mClay} kg lump of clay drops vertically onto its outer rim (r = R) and sticks. What is the new angular speed?`,
          ans: `${wf.toFixed(2)} rad/s`,
          wrong: [`${((M * w0) / (M + mClay)).toFixed(2)} rad/s`, `${(w0 * 0.5).toFixed(2)} rad/s`, `${w0.toFixed(2)} rad/s`],
          explanation: `R² cancels! (½M)ω₀ = (½M + m_clay)ω_f → ω_f = (${0.5 * M} × ${w0}) / ${0.5 * M + mClay} = ${wf.toFixed(2)} rad/s.`
        };
      },
      // Gen 4: Angular impulse τ * dt = I * (wf - w0)
      (r) => {
        const I = pickAt([2, 4, 5, 3, 2, 6, 4, 5, 2.5, 8], r);
        const tau = pickAt([6, 8, 10, 9, 12, 15, 12, 20, 10, 16], r);
        const dt = pickAt([4, 3, 5, 2, 3, 4, 5, 3, 4, 6], r);
        const w0 = pickAt([0, 2, 1, 4, 0, 2, 3, 0, 2, 1], r);
        const wf = w0 + (tau * dt) / I;
        return {
          type: "Graph/Table", topic: "Angular Impulse (τΔt = IΔω)", diff: diffByRound(r),
          prompt: `A flywheel (I = ${I} kg·m²) initially turning at ${w0} rad/s receives a constant torque of ${tau} N·m for ${dt} s. What is its final angular velocity?`,
          ans: `${wf.toFixed(1)} rad/s`,
          wrong: [`${(w0 + (0.5 * tau * dt) / I).toFixed(1)} rad/s`, `${(tau * dt).toFixed(1)} rad/s`, `${(w0 + tau / I).toFixed(1)} rad/s`],
          explanation: `Angular impulse ΔL = τΔt = ${tau * dt} kg·m²/s. Then ω_f = ω₀ + ΔL/I = ${w0} + ${tau * dt}/${I} = ${wf.toFixed(1)} rad/s.`
        };
      },
      // Gen 5: Kepler's 2nd Law elliptical orbit speed ratio rp*vp = ra*va
      (r) => {
        const rp = pickAt([2, 3, 2, 4, 1.5, 2.5, 3, 2, 4, 3], r);
        const ra = pickAt([6, 9, 8, 12, 6, 10, 6, 10, 8, 15], r);
        const vp = pickAt([9, 12, 8, 15, 12, 8, 10, 15, 10, 10], r);
        const va = (rp * vp) / ra;
        return {
          type: "Numerical", topic: "Orbital Angular Momentum (r_p v_p = r_a v_a)", diff: diffByRound(r),
          prompt: `A satellite moves at ${vp} km/s at perigee (r_p = ${rp} Earth radii). What is its speed at apogee (r_a = ${ra} Earth radii)?`,
          ans: `${va.toFixed(2)} km/s`,
          wrong: [`${((ra * vp) / rp).toFixed(1)} km/s`, `${(vp * Math.sqrt(rp / ra)).toFixed(2)} km/s`, `${vp.toFixed(2)} km/s`],
          explanation: `Conserve L = mrv: v_a = (r_p / r_a)·v_p = (${rp}/${ra}) × ${vp} = ${va.toFixed(2)} km/s.`
        };
      },
      // Gen 6: Rolling up a ramp max height h = (1+c)v^2 / (2g)
      (r) => {
        const v0 = pickAt([4, 6, 8, 10, 5, 12, 6, 8, 10, 7], r);
        const isHoop = r % 2 === 1;
        const c = isHoop ? 1.0 : 0.5;
        const h = ((1 + c) * v0 * v0) / (2 * G);
        return {
          type: "Numerical", topic: "Rolling Up a Ramp (Max Height)", diff: diffByRound(r),
          prompt: `A ${isHoop ? "hollow hoop (I = mR²)" : "solid disk (I = ½mR²)"} rolls horizontally at ${v0} m/s and then rolls smoothly up a ramp (use g = 10 m/s²). What vertical height does it reach?`,
          ans: `${h.toFixed(2)} m`,
          wrong: [`${((v0 * v0) / (2 * G)).toFixed(2)} m`, `${((v0 * v0) / ((1 + c) * 2 * G)).toFixed(2)} m`, `${(h * 2).toFixed(2)} m`],
          explanation: `Both translational and rotational KE convert to mgh: ½(1 + ${c})mv₀² = mgh → h = ${(1 + c).toFixed(1)}v₀² / 20 = ${h.toFixed(2)} m!`
        };
      },
      // Gen 7: Rotational KE calculation K_rot = 0.5 * I * w^2
      (r) => {
        const I = pickAt([2, 4, 3, 5, 6, 2.5, 8, 1.5, 10, 4], r);
        const w = pickAt([4, 5, 6, 4, 3, 8, 5, 6, 4, 10], r);
        const K = 0.5 * I * w * w;
        return {
          type: "Numerical", topic: "Rotational Kinetic Energy", diff: diffByRound(r),
          prompt: `A heavy potter's wheel has rotational inertia I = ${I} kg·m² and spins at ω = ${w} rad/s. What is its rotational kinetic energy?`,
          ans: `${K.toFixed(1)} J`,
          wrong: [`${(I * w * w).toFixed(1)} J`, `${(I * w).toFixed(1)} J`, `${(0.5 * I * w).toFixed(1)} J`],
          explanation: `K_rot = ½Iω² = ½(${I})(${w})² = ${K.toFixed(1)} J.`
        };
      },
      // Gen 8: Dart hits pivoted rod L_i = m v L = (1/3 M L^2 + m L^2) w
      (r) => {
        const m = pickAt([0.5, 1.0, 0.5, 1.0, 0.2, 0.6, 1.0, 0.4, 0.5, 1.0], r);
        const M = pickAt([3.0, 3.0, 1.5, 6.0, 1.8, 1.8, 9.0, 2.4, 4.5, 1.5], r);
        const v0 = pickAt([12, 10, 8, 15, 16, 12, 12, 14, 10, 9], r);
        const L = pickAt([1.0, 2.0, 1.0, 1.5, 1.0, 1.2, 2.0, 1.0, 1.0, 1.5], r);
        const wf = (m * v0 * L) / ((M * L * L) / 3 + m * L * L);
        return {
          type: "AP Style/Lab", topic: "Dart Hits Pivoted Rod (L = mvr)", diff: diffByRound(r),
          prompt: `A ${m} kg clay dart moving horizontally at ${v0} m/s sticks to the bottom tip of a hanging ${M} kg rod of length ${L} m (I_end = ⅓ML²) pivoted at the top. What is ω right after impact?`,
          ans: `${wf.toFixed(2)} rad/s`,
          wrong: [`${((m * v0) / ((M + m) * L)).toFixed(2)} rad/s`, `${((m * v0 * L) / ((M * L * L) / 3)).toFixed(2)} rad/s`, `${(v0 / L).toFixed(2)} rad/s`],
          explanation: `Conserve L about pivot: mv₀L = (⅓ML² + mL²)ω → ω = ${wf.toFixed(2)} rad/s.`
        };
      },
      // Gen 9: Symbolic scaling of K_rot & rolling loop height
      (r) => {
        const k = pickAt([2, 3, 4, 5, 2, 3, 4, 6, 2, 3], r);
        return {
          type: "Scaling", topic: "Rotational Kinetic Energy Scaling", diff: diffByRound(r),
          prompt: `A spinning flywheel has angular momentum L and rotational kinetic energy K. If its inertia I is held constant while its angular velocity is multiplied by ${k}, what is its new kinetic energy?`,
          ans: `${k * k}K`,
          wrong: [`${k}K`, `${2 * k}K`, `K / ${k}`],
          explanation: `K_rot = ½Iω² ∝ ω². Multiplying ω by ${k} multiplies K_rot by ${k}² = ${k * k}.`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 7: OSCILLATIONS & SHM (100 Problems)
  // =========================================================================
  buildUnitDeck(
    "unit-7-oscillations",
    { title: "Unit 7: Simple Harmonic Motion, Springs & Pendulums", course: "AP Physics 1", prefix: "P1-U7" },
    [
      { type: "Conceptual", topic: "Amplitude Independence of SHM Period", diff: "easy",
        prompt: "A block on a horizontal spring oscillates with period T = 2.0 s when pulled back 0.10 m. If you instead pull it back TWICE as far (0.20 m) and release it, what is its new period?",
        ans: "Still 2.0 s — SHM period T = 2π√(m/k) is completely independent of amplitude A!",
        wrong: ["4.0 s", "2.83 s", "1.0 s"],
        explanation: "Pulling farther increases restoring force and max speed proportionally, so the round-trip time T = 2π√(m/k) stays identical!" },
      { type: "Conceptual", topic: "Pendulum Mass Independence", diff: "easy",
        prompt: "A simple pendulum has a 1 kg brass bob and period T. If you replace the bob with a 4 kg lead bob of the same length L, what is the new period?",
        ans: "Still T — pendulum period T = 2π√(L/g) does NOT depend on mass!",
        wrong: ["2T", "4T", "T / 2"],
        explanation: "Just like free fall, gravitational restoring force scales with m while inertia scales with m, so mass cancels out." },
      { type: "Conceptual", topic: "Vertical Spring Period vs. Horizontal", diff: "medium",
        prompt: "A mass-spring system has period T when oscillating horizontally on a frictionless table. If you hang the SAME mass and spring vertically on Earth (or on the Moon!), what happens to its period?",
        ans: "Unchanged (still T!) — gravity only shifts the equilibrium point down by mg/k",
        wrong: ["Shorter on Earth, longer on the Moon", "Longer vertically because gravity pulls down", "Zero on the Moon"],
        explanation: "Constant gravity simply offsets equilibrium by y_eq = mg/k; oscillations about that equilibrium still obey F_net = −ky with T = 2π√(m/k)!" },
      { type: "Conceptual", topic: "Max Speed vs. Max Acceleration Locations", diff: "easy",
        prompt: "For a mass oscillating in SHM between −A and +A, where are its speed |v| and acceleration magnitude |a| greatest?",
        ans: "Speed is greatest at equilibrium (x = 0); acceleration is greatest at the endpoints (x = ±A)",
        wrong: ["Both are greatest at x = 0", "Both are greatest at x = ±A", "Speed is greatest at ±A; acceleration is greatest at x = 0"],
        explanation: "At x = 0, U_s = 0 so KE and speed peak while F = −kx = 0 (a = 0). At x = ±A, v = 0 while spring stretch and acceleration peak!" },
      { type: "Conceptual", topic: "Mass Dropped on SHM at Equilibrium (AP Style)", diff: "hard",
        prompt: "AP Style Classic: A block oscillates on a horizontal spring. At the exact instant it passes through equilibrium (x = 0) at max speed, an identical mass drops straight onto it and sticks. What happens to T and A?",
        ans: "Period T INCREASES (by √2) and Amplitude A DECREASES (by 1/√2 because inelastic capture loses KE!)",
        wrong: ["Period increases and Amplitude stays the same", "Both Period and Amplitude stay the same", "Period increases and Amplitude increases"],
        explanation: "Mass doubles → T = 2π√(2m/k) = √2 T. At x = 0, momentum conservation halves speed → KE drops in half → ½kA₂² = ½(½kA₁²) → A₂ = A₁/√2!" },
      { type: "Conceptual", topic: "Mass Dropped on SHM at Endpoint (Contrast Trap!)", diff: "hard",
        prompt: "Now contrast! An identical mass drops onto the oscillating block at the TURNAROUND ENDPOINT (x = +A, where v = 0). What happens to Period T and Amplitude A?",
        ans: "Period T INCREASES (by √2), while Amplitude A STAYS EXACTLY THE SAME!",
        wrong: ["Both T and A decrease", "A drops by 1/√2 just like at x = 0", "Neither T nor A changes"],
        explanation: "At x = +A, v = 0 so NO kinetic energy is lost during the drop! All elastic energy ½kA² stays intact → A stays unchanged while doubled mass raises T by √2!" },
      { type: "Graph/Table", topic: "Phase Relationship of x(t), v(t), a(t)", diff: "medium",
        prompt: "On synchronized SHM graphs of x(t), v(t), and a(t), how is acceleration a(t) ALWAYS related to position x(t)?",
        ans: "Exactly 180° out of phase (a = −ω²x — inverted mirror image of x(t)!)",
        wrong: ["In phase with x(t)", "90° ahead of x(t)", "Always positive"],
        explanation: "SHM is defined by a(t) = −ω²x(t): whenever x is maximum positive, a is maximum negative, and both cross zero together!" },
      { type: "AP Style/Lab", topic: "Linearizing Pendulum Data (T² vs. L)", diff: "medium",
        prompt: "AP Lab Style (2024): A student measures pendulum period T for different string lengths L and plots T² on the vertical axis vs. L on the horizontal axis. What does the slope equal?",
        ans: "4π² / g",
        wrong: ["2π / g", "g / (4π²)", "2π√g"],
        explanation: "Squaring T = 2π√(L/g) gives T² = (4π²/g)L, so plotting T² vs. L gives a straight line with slope 4π²/g (and g = 4π² / slope)!" },
      { type: "AP Style/Lab", topic: "Linearizing Mass-Spring Data (T² vs. m)", diff: "medium",
        prompt: "AP Lab: Students hang various masses m on a spring and plot T² vs. m, obtaining a straight line of slope S. How do they calculate the spring constant k?",
        ans: "k = 4π² / S",
        wrong: ["k = 2π / S", "k = 4π² · S", "k = S / (4π²)"],
        explanation: "From T² = (4π²/k)m, slope S = 4π²/k → k = 4π² / S." },
      { type: "Conceptual", topic: "Springs in Parallel vs. Series", diff: "medium",
        prompt: "Two identical springs (each constant k) support a block side-by-side (parallel). How does the parallel period compare to a single spring's period T₀?",
        ans: "T₀ / √2 (parallel springs double stiffness to k_eq = 2k, making it oscillate faster)",
        wrong: ["√2 · T₀", "T₀ / 2", "2T₀"],
        explanation: "Parallel springs share the load: k_par = k + k = 2k → T = 2π√(m/(2k)) = T₀ / √2." },
      { type: "Conceptual", topic: "Pendulum in Accelerating Elevator", diff: "medium",
        prompt: "A grandfather clock (simple pendulum) is placed inside an elevator accelerating DOWNWARD at 2 m/s². Does the clock run fast, slow, or accurately?",
        ans: "Slow — effective gravity g_eff = g − a is smaller, increasing period T = 2π√(L/g_eff)",
        wrong: ["Fast — less tension lets it swing quicker", "Accurately — gravity is still 9.8 m/s²", "Stops ticking completely"],
        explanation: "Downward acceleration reduces effective gravity to g_eff = g − a, lengthening each swing period T so the clock ticks SLOWER." },
      { type: "Conceptual", topic: "Energy Split at x = A/2", diff: "hard",
        prompt: "A mass-spring oscillator has total energy E_tot = ½kA². When the block is halfway to the endpoint (x = A/2), what fraction of its energy is KINETIC?",
        ans: "3/4 (since U_s = ½k(A/2)² = ¼E_tot, leaving ¾E_tot as kinetic!)",
        wrong: ["1/2", "1/4", "1/√2"],
        explanation: "U_s / E_tot = (x/A)² = (½)² = ¼, so kinetic energy fraction is 1 − ¼ = ¾!" },
      { type: "Conceptual", topic: "Half-Cycle Energy & Frequency", diff: "medium",
        prompt: "A block on a spring oscillates with frequency f = 2 Hz. How many times per second does its KINETIC ENERGY reach a maximum?",
        ans: "4 times per second (2f — KE peaks TWICE every full cycle, going right and going left through x = 0!)",
        wrong: ["2 times per second", "1 time per second", "8 times per second"],
        explanation: "Each oscillation passes through equilibrium x = 0 twice (once moving right, once moving left), so KE oscillates at frequency 2f!" },
      { type: "Conceptual", topic: "Riding Block Slip Point", diff: "hard",
        prompt: "A coin rests on top of an oscillating horizontal block. At which position is the coin most likely to slip off?",
        ans: "At the turning points x = ±A, where required static friction mω²A is maximum",
        wrong: ["At x = 0 where speed is maximum", "Halfway out at x = A/2", "Equally likely everywhere"],
        explanation: "Static friction provides f_s = ma = mω²|x|, which peaks at the endpoints |x| = A." },
      { type: "Scaling", topic: "Pendulum on the Moon", diff: "easy",
        prompt: "Gravity on the Moon is 1/6 of Earth's gravity. If a pendulum has period T on Earth, what is its period on the Moon?",
        ans: "√6 · T ≈ 2.45 T",
        wrong: ["6T", "T / √6", "T / 6"],
        explanation: "T = 2π√(L/g) ∝ 1/√g. Dividing g by 6 multiplies T by √6." },
      { type: "Scaling", topic: "Spring SHM Max Speed Scaling", diff: "medium",
        prompt: "A mass-spring oscillator's amplitude A is doubled and its spring constant k is quadrupled (same mass m). By what factor does its maximum speed v_max change?",
        ans: "4× (v_max = A√(k/m) → 2 × √4 = 4)",
        wrong: ["2×", "8×", "16×"],
        explanation: "v_max = ωA = A√(k/m). Doubling A (×2) and quadrupling k (×√4 = ×2) gives 2 × 2 = 4×." },
    ],
    [
      // Gen 1: Mass-spring period T = 2*pi*sqrt(m/k)
      (r) => {
        const m = pickAt([1, 2, 4, 0.5, 3, 2, 5, 1.5, 4, 2.5], r);
        const k = pickAt([25, 50, 100, 50, 75, 200, 125, 60, 160, 100], r);
        const T = 2 * Math.PI * Math.sqrt(m / k);
        return {
          type: "Numerical", topic: "Mass-Spring Period", diff: diffByRound(r),
          prompt: `A ${m} kg block oscillates horizontally on a frictionless surface attached to a spring with k = ${k} N/m. What is its period of oscillation T?`,
          ans: `${T.toFixed(2)} s`,
          wrong: [`${(1 / T).toFixed(2)} s`, `${(2 * Math.PI * Math.sqrt(k / m)).toFixed(2)} s`, `${(Math.sqrt(m / k)).toFixed(2)} s`],
          explanation: `T = 2π√(m/k) = 2π√(${m}/${k}) = ${T.toFixed(2)} s.`
        };
      },
      // Gen 2: Max speed & max accel in SHM
      (r) => {
        const w = pickAt([4, 5, 6, 8, 10, 3, 5, 7, 6, 4], r);
        const A = pickAt([0.2, 0.3, 0.25, 0.15, 0.2, 0.5, 0.4, 0.2, 0.35, 0.6], r);
        const vMax = w * A;
        const aMax = w * w * A;
        if (r % 2 === 0) {
          return {
            type: "Numerical", topic: "SHM Maximum Speed", diff: diffByRound(r),
            prompt: `A mass-spring oscillator has angular frequency ω = ${w} rad/s and amplitude A = ${A} m. What is its maximum speed at equilibrium?`,
            ans: `${vMax.toFixed(2)} m/s`,
            wrong: [`${aMax.toFixed(2)} m/s`, `${(w / A).toFixed(2)} m/s`, `${(0.5 * vMax).toFixed(2)} m/s`],
            explanation: `v_max = ωA = (${w})(${A}) = ${vMax.toFixed(2)} m/s.`
          };
        }
        return {
          type: "Numerical", topic: "SHM Maximum Acceleration", diff: diffByRound(r),
          prompt: `An oscillator has angular frequency ω = ${w} rad/s and amplitude A = ${A} m. What is its maximum acceleration magnitude at the turning points?`,
          ans: `${aMax.toFixed(2)} m/s²`,
          wrong: [`${vMax.toFixed(2)} m/s²`, `${(w * A * A).toFixed(2)} m/s²`, `${(0.5 * aMax).toFixed(2)} m/s²`],
          explanation: `a_max = ω²A = (${w})²(${A}) = ${aMax.toFixed(2)} m/s².`
        };
      },
      // Gen 3: Simple pendulum period T = 2*pi*sqrt(L/g)
      (r) => {
        const L = pickAt([0.4, 0.9, 1.0, 1.6, 2.5, 3.6, 0.64, 1.44, 2.25, 4.0], r);
        const T = 2 * Math.PI * Math.sqrt(L / G);
        return {
          type: "Numerical", topic: "Simple Pendulum Period", diff: diffByRound(r),
          prompt: `A simple pendulum of length L = ${L} m swings through small angles on Earth (use g = 10 m/s²). What is its period?`,
          ans: `${T.toFixed(2)} s`,
          wrong: [`${(T / (2 * Math.PI)).toFixed(2)} s`, `${(2 * Math.PI * (L / G)).toFixed(2)} s`, `${(1 / T).toFixed(2)} s`],
          explanation: `T = 2π√(L/g) = 2π√(${L}/10) = ${T.toFixed(2)} s.`
        };
      },
      // Gen 4: Total mechanical energy E = 0.5 k A^2
      (r) => {
        const k = pickAt([50, 100, 80, 200, 120, 60, 150, 40, 160, 90], r);
        const A = pickAt([0.2, 0.3, 0.5, 0.1, 0.4, 0.5, 0.2, 0.6, 0.25, 0.4], r);
        const E = 0.5 * k * A * A;
        return {
          type: "Numerical", topic: "Total Energy in SHM", diff: diffByRound(r),
          prompt: `A horizontal mass-spring system (k = ${k} N/m) oscillates with amplitude A = ${A} m. What is its total mechanical energy?`,
          ans: `${E.toFixed(2)} J`,
          wrong: [`${(k * A * A).toFixed(2)} J`, `${(k * A).toFixed(2)} J`, `${(0.5 * k * A).toFixed(2)} J`],
          explanation: `Total energy equals max spring potential energy: E = ½kA² = ½(${k})(${A})² = ${E.toFixed(2)} J.`
        };
      },
      // Gen 5: Reading period & frequency from x(t) graph/table
      (r) => {
        const tPeakToPeak = pickAt([0.8, 1.2, 1.6, 2.0, 2.4, 0.5, 1.0, 1.5, 3.0, 4.0], r);
        const freq = 1 / tPeakToPeak;
        const halfT = tPeakToPeak / 2;
        return {
          type: "Graph/Table", topic: "Reading SHM Graph Period & Frequency", diff: diffByRound(r),
          prompt: `On an x–t graph of a mass-spring oscillator, the block moves from its maximum positive peak (+A) to its minimum negative trough (−A) in ${halfT.toFixed(2)} s. What is its oscillation frequency f?`,
          ans: `${freq.toFixed(2)} Hz`,
          wrong: [`${(1 / halfT).toFixed(2)} Hz`, `${tPeakToPeak.toFixed(2)} Hz`, `${(freq * 0.5).toFixed(2)} Hz`],
          explanation: `Peak to trough is HALF a period (T/2 = ${halfT.toFixed(2)} s), so full period T = ${tPeakToPeak.toFixed(2)} s and f = 1/T = ${freq.toFixed(2)} Hz!`
        };
      },
      // Gen 6: Riding block max safe amplitude A_max = mu*M*g/k
      (r) => {
        const M = pickAt([2, 3, 4, 5, 2, 4, 6, 3, 5, 4], r);
        const k = pickAt([50, 75, 100, 100, 40, 80, 120, 60, 125, 160], r);
        const mu = pickAt([0.4, 0.5, 0.3, 0.6, 0.25, 0.4, 0.5, 0.3, 0.5, 0.6], r);
        const aMax = (mu * M * G) / k;
        return {
          type: "Numerical", topic: "Block Riding on Oscillating Mass", diff: diffByRound(r),
          prompt: `A coin rests on a ${M} kg oscillating block (k = ${k} N/m, μ_s = ${mu}, g = 10 m/s²). What is the maximum amplitude A_max before the coin slips off at the endpoints?`,
          ans: `${aMax.toFixed(3)} m`,
          wrong: [`${((M * G) / k).toFixed(3)} m`, `${(aMax * 2).toFixed(3)} m`, `${((mu * G) / k).toFixed(3)} m`],
          explanation: `At x = ±A, a_max = (k/M)A ≤ μ_s g → A_max = μ_s Mg / k = (${mu}×${M}×10)/${k} = ${aMax.toFixed(3)} m.`
        };
      },
      // Gen 7: AP Lab T^2 vs L slope -> unknown planet g
      (r) => {
        const slope = pickAt([4.0, 8.0, 10.0, 5.0, 2.0, 6.0, 12.0, 3.2, 4.9, 16.0], r);
        const gPlanet = (4 * Math.PI * Math.PI) / slope;
        return {
          type: "AP Style/Lab", topic: "Pendulum Lab Linearization (Find g)", diff: diffByRound(r),
          prompt: `AP Lab: Astronauts on an exoplanet plot pendulum T² vs. L and measure a best-fit slope of ${slope.toFixed(1)} s²/m. What is the exoplanet's surface gravity g?`,
          ans: `${gPlanet.toFixed(2)} m/s²`,
          wrong: [`${((2 * Math.PI) / slope).toFixed(2)} m/s²`, `${(4 * Math.PI * Math.PI * slope).toFixed(1)} m/s²`, `${(1 / slope).toFixed(2)} m/s²`],
          explanation: `Since T² = (4π²/g)L, g = 4π² / slope = 39.48 / ${slope.toFixed(1)} = ${gPlanet.toFixed(2)} m/s².`
        };
      },
      // Gen 8: Elevator pendulum period T = 2*pi*sqrt(L/(g+a))
      (r) => {
        const L = pickAt([1.2, 1.6, 2.0, 1.5, 0.8, 2.4, 1.8, 1.0, 2.5, 1.4], r);
        const a = pickAt([2, -2, 6, -4, 2, -2, 8, -5, 2.5, -3], r);
        const gEff = G + a;
        const T = 2 * Math.PI * Math.sqrt(L / gEff);
        return {
          type: "Numerical", topic: "Pendulum in Accelerating Elevator", diff: diffByRound(r),
          prompt: `A ${L} m pendulum hangs in an elevator accelerating ${a > 0 ? "upward" : "downward"} at ${Math.abs(a)} m/s² (use g = 10 m/s²). What is its period?`,
          ans: `${T.toFixed(2)} s`,
          wrong: [`${(2 * Math.PI * Math.sqrt(L / G)).toFixed(2)} s`, `${(2 * Math.PI * Math.sqrt(L / (G - a))).toFixed(2)} s`, `${(T * 0.5).toFixed(2)} s`],
          explanation: `g_eff = g ${a >= 0 ? "+" : "−"} ${Math.abs(a)} = ${gEff} m/s² → T = 2π√(${L}/${gEff}) = ${T.toFixed(2)} s.`
        };
      },
      // Gen 9: Scaling mass-spring period
      (r) => {
        const mF = pickAt([4, 9, 16, 4, 9, 2, 8, 4, 9, 16], r);
        const kF = pickAt([1, 1, 4, 4, 9, 2, 2, 16, 4, 1], r);
        const mult = Math.sqrt(mF / kF);
        const ans = Number.isInteger(mult) ? `${mult}T` : `${mult.toFixed(2)}T`;
        return {
          type: "Scaling", topic: "Mass-Spring Period Scaling", diff: diffByRound(r),
          prompt: `A mass-spring oscillator has period T. If mass m is multiplied by ${mF} and spring constant k is multiplied by ${kF}, what is the new period?`,
          ans,
          wrong: [`${(mF / kF).toFixed(2).replace(/\.00$/, "")}T`, `${(1 / mult).toFixed(2).replace(/\.00$/, "")}T`, `${(mult * 2).toFixed(2).replace(/\.00$/, "")}T`],
          explanation: `T = 2π√(m/k) scales by √(${mF}/${kF}) = ${ans}.`
        };
      },
    ]
  );

  // =========================================================================
  // UNIT 8: FLUIDS (100 Problems — 2025/2026 AP Physics 1 CED!)
  // =========================================================================
  buildUnitDeck(
    "unit-8-fluids",
    { title: "Unit 8: Hydrostatic Pressure, Buoyancy, Continuity & Bernoulli", course: "AP Physics 1", prefix: "P1-U8" },
    [
      { type: "Conceptual", topic: "Hydrostatic Paradox (Container Shape)", diff: "easy",
        prompt: "Three different open vases — one wide, one narrow, one funnel-shaped — are filled to the EXACT same depth h with water. How do the water pressures at the bottom of the three vases compare?",
        ans: "All three have the exact same bottom pressure P = P₀ + ρgh (shape and total volume do not matter!)",
        wrong: ["The widest vase has the greatest pressure because it holds the most water", "The narrow vase has the greatest pressure", "The funnel has the lowest pressure"],
        explanation: "Hydrostatic pressure P = P₀ + ρgh depends ONLY on fluid density ρ, gravity g, and vertical depth h!" },
      { type: "Conceptual", topic: "Famous Boat-Anchor Paradox", diff: "hard",
        prompt: "AP Physics 1 Favorite: A boat floats in a small pool carrying a dense iron anchor. You throw the anchor overboard and it sinks to the bottom. What happens to the pool's water level?",
        ans: "It FALLS — while floating, the anchor displaced its weight of water; once sunk, it only displaces its smaller volume!",
        wrong: ["It RISES because the anchor enters the water", "It stays at the exact same level", "It rises first and then returns to original height"],
        explanation: "Floating displaces V_1 = m/ρ_water; sunk displaces V_2 = m/ρ_iron. Since ρ_iron > ρ_water, V_2 < V_1, so the water level drops!" },
      { type: "Conceptual", topic: "Melting Ice Cube in Water", diff: "medium",
        prompt: "An ice cube floats freely in a glass of fresh water filled to the brim. As the ice cube completely melts (neglect evaporation), what happens to the water level?",
        ans: "Stays EXACTLY the same — the floating ice already displaced a weight of water equal to its own melted volume!",
        wrong: ["Overflows the glass", "Drops slightly", "Depends on the shape of the ice cube"],
        explanation: "By Archimedes' principle, floating ice displaces water of mass equal to the ice's own mass — which turns into that EXACT volume of liquid water when melted!" },
      { type: "Conceptual", topic: "Submerged Object Depth & Buoyant Force", diff: "easy",
        prompt: "A solid steel cube is completely submerged 2 m below the surface of a deep lake, then lowered to 10 m below the surface. How does the buoyant force on the cube change?",
        ans: "Stays CONSTANT — water is incompressible, so pressure difference (P_bot − P_top) = ρgH stays identical!",
        wrong: ["Increases by 5× because pressure is 5× greater", "Decreases as depth increases", "Drops to zero at the bottom"],
        explanation: "Both top and bottom pressures rise by the same ρgΔh, leaving their difference — and F_b = ρ_fluid V_obj g — completely unchanged!" },
      { type: "Conceptual", topic: "Floating Object Buoyant Force vs. Weight", diff: "easy",
        prompt: "A 3 kg wooden log floats peacefully in a lake (use g = 10 m/s²). What is the magnitude of the buoyant force on the log?",
        ans: "30 N (floating equilibrium requires F_b = mg regardless of how much is submerged!)",
        wrong: ["Less than 30 N because it is only partly submerged", "Greater than 30 N so it can float", "Depends on the wood's density"],
        explanation: "Any floating object in equilibrium has ΣF_y = 0, so buoyant force equals its exact weight mg = 30 N." },
      { type: "Conceptual", topic: "Floating Object — Saltwater vs. Freshwater", diff: "medium",
        prompt: "A cargo ship sails from a freshwater river (ρ = 1000 kg/m³) out into denser ocean saltwater (ρ = 1025 kg/m³). Compare the buoyant force and the ship's submerged depth.",
        ans: "Buoyant force stays EQUAL to the ship's weight, so the ship rides HIGHER (less submerged volume needed!)",
        wrong: ["Buoyant force increases and the ship rides higher", "Buoyant force increases and it sinks deeper", "Submerged depth stays the same"],
        explanation: "F_b must still equal mg! Because ρ_salt > ρ_fresh, F_b = ρV_sub g = mg requires a SMALLER submerged volume V_sub." },
      { type: "Conceptual", topic: "Hydraulic Lift Energy Conservation", diff: "medium",
        prompt: "A hydraulic car lift multiplies your input force by 10× (output area A₂ = 10 A₁). To lift a car by 0.2 m, how far must you push the small input piston?",
        ans: "2.0 m (10× distance — hydraulic lifts multiply force, NOT work or energy!)",
        wrong: ["0.2 m", "0.02 m", "20 m"],
        explanation: "Incompressible fluid volume A₁d₁ = A₂d₂ (and work F₁d₁ = F₂d₂) forces d₁ = 10 d₂ = 2.0 m." },
      { type: "Conceptual", topic: "Venturi Pipe Constriction (Continuity + Bernoulli)", diff: "easy",
        prompt: "Ideal water flows steadily through a horizontal pipe that narrows to a smaller diameter. Inside the NARROW section, how do the water's speed and static pressure change?",
        ans: "Speed INCREASES (continuity Av = const) and static pressure DECREASES (Bernoulli P + ½ρv² = const)",
        wrong: ["Speed increases and pressure increases", "Speed decreases and pressure increases", "Speed increases and pressure stays constant"],
        explanation: "Narrowing area forces speed UP (A₁v₁ = A₂v₂), and Bernoulli's equation P + ½ρv² = const demands pressure DROP where speed rises!" },
      { type: "Conceptual", topic: "Torricelli Tank Leak Speed Independence", diff: "medium",
        prompt: "Two identical open tanks are filled to depth h = 5 m: Tank A holds water (ρ = 1000 kg/m³) and Tank B holds mercury (ρ = 13,600 kg/m³). Compare the exit jet speeds from identical tiny holes at the bottom.",
        ans: "IDENTICAL — Torricelli exit speed v = √(2gh) is completely independent of fluid density!",
        wrong: ["Mercury exits faster because bottom pressure is 13.6× higher", "Water exits faster because it is lighter", "Mercury exits √13.6 times faster"],
        explanation: "Higher density creates 13.6× pressure, but the fluid is also 13.6× harder to accelerate! Density cancels in ρgh = ½ρv² → v = √(2gh)." },
      { type: "Conceptual", topic: "Airplane Wing Bernoulli Lift", diff: "easy",
        prompt: "Air streams faster over the curved upper surface of a wing than along its flatter underside. According to Bernoulli's principle, how does this create lift?",
        ans: "Faster airflow on top creates LOWER static pressure above the wing than below, producing net upward force",
        wrong: ["Faster airflow creates higher pressure on top", "Air underneath slows to zero pressure", "Density of air doubles underneath"],
        explanation: "By P + ½ρv² = const, higher speed v_top lowers P_top below P_bot, generating upward lift F = (P_bot − P_top)A." },
      { type: "AP Style/Lab", topic: "Experimental Design — Measuring Fluid Density via Scale", diff: "hard",
        prompt: "AP Lab: A student hangs a metal cube of known volume V from a spring scale, reading W_air in air and W_app when fully submerged in an unknown liquid. How is the liquid's density ρ_fluid calculated?",
        ans: "ρ_fluid = (W_air − W_app) / (V · g)",
        wrong: ["ρ_fluid = W_app / (V · g)", "ρ_fluid = W_air / (V · g)", "ρ_fluid = (W_air + W_app) / (V · g)"],
        explanation: "The scale reading drops by the buoyant force: F_b = W_air − W_app = ρ_fluid V g → ρ_fluid = (W_air − W_app) / (Vg)." },
      { type: "AP Style/Lab", topic: "AP Style (2025 Q4) — Torricelli Range Maximization", diff: "hard",
        prompt: "A tall open tank of total water height H sits on a table. At what height y above the tank's base should you punch a tiny hole so the horizontal water jet lands the FARTHEST away?",
        ans: "Halfway up (y = H / 2), giving maximum horizontal range R_max = H!",
        wrong: ["At the very bottom (y = 0) for highest exit speed", "Near the top (y = 3H/4) for longest fall time", "At y = H / 4"],
        explanation: "Jet speed is √(2g(H − y)) and fall time is √(2y/g), so range R = 2√(y(H − y)), which peaks at y = H/2 with R = H!" },
      { type: "Scaling", topic: "Pipe Radius Halved — Speed Scaling", diff: "easy",
        prompt: "Water flows at speed v through a circular pipe of radius R that tapers down to radius R/2. What is the water's speed in the narrow pipe?",
        ans: "4v (cross-sectional area πr² shrinks by a factor of 4!)",
        wrong: ["2v", "v / 2", "v / 4"],
        explanation: "Continuity A₁v₁ = A₂v₂ with A = πr² gives v₂ = v₁(r₁/r₂)² = 4v." },
      { type: "Scaling", topic: "Hydraulic Piston Diameter Scaling", diff: "easy",
        prompt: "A hydraulic press has an output circular piston with 3× the DIAMETER of the input piston. Pushing the input piston with 50 N produces what output force?",
        ans: "450 N (area scales with diameter², giving 3² = 9× force multiplication!)",
        wrong: ["150 N", "50 N", "1350 N"],
        explanation: "F₂ = F₁(A₂/A₁) = F₁(d₂/d₁)² = 50 × 3² = 450 N." },
      { type: "Graph/Table", topic: "Pressure vs. Depth Graph", diff: "easy",
        prompt: "A graph of absolute pressure P (kPa) vs. depth h (m) in a tank of liquid is a straight line with vertical intercept 101 kPa and slope 8.0 kPa/m (use g = 10 m/s²). What is the liquid's density?",
        ans: "800 kg/m³ (slope = ρg = 8000 Pa/m → ρ = 800 kg/m³)",
        wrong: ["1000 kg/m³", "80 kg/m³", "1010 kg/m³"],
        explanation: "From P = P₀ + (ρg)h, the slope equals ρg = 8000 Pa/m. Dividing by g = 10 m/s² gives ρ = 800 kg/m³ (oil!)." },
      { type: "Conceptual", topic: "U-Tube Manometer Taller Column", diff: "medium",
        prompt: "Oil (ρ = 800 kg/m³) floats on top of water (ρ = 1000 kg/m³) inside an open U-tube. Which liquid surface sits HIGHER above the bottom of the U-tube?",
        ans: "The lighter oil column sits higher — it takes a taller column of lower-density oil to match the water's hydrostatic pressure",
        wrong: ["The denser water sits higher", "Both liquid tops sit at the exact same height", "Depends on the width of each arm"],
        explanation: "At the oil–water interface, ρ_oil h_oil = ρ_water h_water. Smaller ρ_oil requires a taller h_oil!" },
    ],
    [
      // Gen 1: Gauge & Absolute Pressure P = P0 + rho*g*h
      (r) => {
        const rho = pickAt([1000, 1000, 800, 1025, 1200, 1000, 900, 1000, 1025, 800], r);
        const h = pickAt([5, 10, 15, 20, 8, 12, 25, 30, 4, 18], r);
        const gaugeKpa = (rho * G * h) / 1000;
        const absKpa = 101 + gaugeKpa;
        return {
          type: "Numerical", topic: "Hydrostatic Pressure with Depth", diff: diffByRound(r),
          prompt: `A diver descends ${h} m below the surface of a fluid with density ${rho} kg/m³ (use P₀ = 101 kPa, g = 10 m/s²). What is the ABSOLUTE pressure at this depth?`,
          ans: `${absKpa.toFixed(1)} kPa`,
          wrong: [`${gaugeKpa.toFixed(1)} kPa`, `${(101 + gaugeKpa / 2).toFixed(1)} kPa`, `${(101 + gaugeKpa * 2).toFixed(1)} kPa`],
          explanation: `P_abs = P₀ + ρgh = 101 kPa + (${rho}×10×${h})/1000 = 101 + ${gaugeKpa.toFixed(1)} = ${absKpa.toFixed(1)} kPa.`
        };
      },
      // Gen 2: Submerged fraction of floating block = rho_obj / rho_fluid
      (r) => {
        const rhoObj = pickAt([600, 750, 800, 400, 900, 650, 720, 850, 500, 920], r);
        const rhoFlu = pickAt([1000, 1000, 1000, 800, 1000, 1000, 1200, 1000, 1000, 1000], r);
        const pct = (rhoObj / rhoFlu) * 100;
        return {
          type: "Numerical", topic: "Archimedes Floating Fraction", diff: diffByRound(r),
          prompt: `A solid block of density ${rhoObj} kg/m³ floats in a liquid of density ${rhoFlu} kg/m³. What percentage of the block's volume is submerged BELOW the surface?`,
          ans: `${pct.toFixed(0)}%`,
          wrong: [`${(100 - pct).toFixed(0)}%`, "50%", `${Math.min(99, pct / 2).toFixed(0)}%`],
          explanation: `Floating equilibrium ρ_obj V g = ρ_fluid V_sub g → V_sub / V = ${rhoObj} / ${rhoFlu} = ${pct.toFixed(0)}%.`
        };
      },
      // Gen 3: Apparent weight of submerged metal block W_app = mg - rho*V*g
      (r) => {
        const m = pickAt([5, 6, 8, 10, 4, 7, 12, 9, 5, 8], r);
        const vol = pickAt([0.002, 0.002, 0.003, 0.004, 0.001, 0.002, 0.005, 0.003, 0.0015, 0.0025], r);
        const Fb = 1000 * vol * G;
        const wApp = m * G - Fb;
        return {
          type: "Numerical", topic: "Apparent Weight (Buoyancy Scale)", diff: diffByRound(r),
          prompt: `A ${m} kg metal block of volume ${vol} m³ hangs from a spring scale and is fully submerged in water (ρ = 1000 kg/m³, g = 10 m/s²). What does the scale read?`,
          ans: `${wApp.toFixed(1)} N`,
          wrong: [`${(m * G).toFixed(1)} N`, `${Fb.toFixed(1)} N`, `${(m * G + Fb).toFixed(1)} N`],
          explanation: `F_b = ρ_w V g = 1000(${vol})(10) = ${Fb.toFixed(1)} N. Apparent weight T = mg − F_b = ${m * G} − ${Fb.toFixed(1)} = ${wApp.toFixed(1)} N.`
        };
      },
      // Gen 4: Continuity equation A1*v1 = A2*v2 with radii
      (r) => {
        const r1 = pickAt([6, 8, 10, 9, 12, 6, 8, 10, 12, 15], r);
        const r2 = pickAt([3, 4, 5, 3, 4, 2, 2, 2, 6, 5], r);
        const v1 = pickAt([2, 1.5, 2.5, 1, 1.5, 1, 0.5, 0.8, 3, 2], r);
        const v2 = v1 * (r1 / r2) * (r1 / r2);
        return {
          type: "Numerical", topic: "Continuity Equation (Pipe Constriction)", diff: diffByRound(r),
          prompt: `Water flows at ${v1} m/s through a circular pipe of radius ${r1} cm, which narrows smoothly to radius ${r2} cm. What is the water speed in the narrow section?`,
          ans: `${v2.toFixed(1)} m/s`,
          wrong: [`${(v1 * (r1 / r2)).toFixed(1)} m/s`, `${(v1 * (r2 / r1)).toFixed(1)} m/s`, `${(v2 * 0.5).toFixed(1)} m/s`],
          explanation: `A₁v₁ = A₂v₂ → v₂ = v₁(r₁/r₂)² = ${v1}(${r1}/${r2})² = ${v2.toFixed(1)} m/s.`
        };
      },
      // Gen 5: Horizontal Bernoulli pressure drop P2 = P1 - 0.5*rho*(v2^2 - v1^2)
      (r) => {
        const p1 = pickAt([180, 200, 160, 220, 150, 240, 190, 210, 175, 250], r);
        const v1 = pickAt([2, 2, 4, 2, 3, 4, 2, 3, 2, 4], r);
        const v2 = pickAt([6, 8, 8, 10, 7, 10, 8, 9, 6, 12], r);
        const p2 = p1 - (0.5 * 1000 * (v2 * v2 - v1 * v1)) / 1000;
        return {
          type: "Numerical", topic: "Horizontal Bernoulli Venturi Drop", diff: diffByRound(r),
          prompt: `Water (ρ = 1000 kg/m³) flows horizontally through a wide pipe at ${v1} m/s and pressure ${p1} kPa, then enters a narrow throat at ${v2} m/s. What is the pressure in the throat?`,
          ans: `${p2.toFixed(1)} kPa`,
          wrong: [`${(p1 + (p1 - p2)).toFixed(1)} kPa`, `${(p1 - (v2 - v1)).toFixed(1)} kPa`, `${(p1 - 0.5 * (v2 - v1) ** 2).toFixed(1)} kPa`],
          explanation: `P₂ = P₁ − ½ρ(v₂² − v₁²) = ${p1} − 0.5(${v2 * v2} − ${v1 * v1}) = ${p2.toFixed(1)} kPa.`
        };
      },
      // Gen 6: Torricelli exit speed v = sqrt(2gh)
      (r) => {
        const h = pickAt([1.8, 3.2, 5.0, 7.2, 9.8, 0.8, 2.45, 4.05, 8.0, 12.8], r);
        const v = Math.sqrt(2 * G * h);
        return {
          type: "Numerical", topic: "Torricelli's Theorem (Tank Leak)", diff: diffByRound(r),
          prompt: `A tiny hole is punched in the side of a large open water tank at a depth of ${h} m below the water surface (use g = 10 m/s²). At what speed does the water jet shoot out?`,
          ans: `${v.toFixed(1)} m/s`,
          wrong: [`${Math.sqrt(G * h).toFixed(1)} m/s`, `${(2 * G * h).toFixed(1)} m/s`, `${(v * 0.5).toFixed(1)} m/s`],
          explanation: `Torricelli's Theorem (from Bernoulli): v = √(2gh) = √(20 × ${h}) = ${v.toFixed(1)} m/s.`
        };
      },
      // Gen 7: Hydraulic lift force multiplication F2 = F1*(A2/A1)
      (r) => {
        const f1 = pickAt([100, 150, 200, 250, 80, 120, 300, 180, 240, 400], r);
        const ratio = pickAt([10, 12, 15, 20, 25, 16, 8, 14, 18, 30], r);
        const f2 = f1 * ratio;
        return {
          type: "Numerical", topic: "Pascal's Principle Hydraulic Lift", diff: diffByRound(r),
          prompt: `A hydraulic lift's output piston has ${ratio}× the area of its input piston. If you apply ${f1} N to the input piston, how heavy a load can the output piston support?`,
          ans: `${(f2 / 1000).toFixed(2)} kN`,
          wrong: [`${((f1 * Math.sqrt(ratio)) / 1000).toFixed(2)} kN`, `${((f1 * ratio * ratio) / 1000).toFixed(1)} kN`, `${(f1 / 1000).toFixed(2)} kN`],
          explanation: `By Pascal's Principle, P₁ = P₂ → F₂ = F₁(A₂/A₁) = ${f1} × ${ratio} = ${f2} N = ${(f2 / 1000).toFixed(2)} kN.`
        };
      },
      // Gen 8: U-tube manometer two fluids rho1*h1 = rho2*h2
      (r) => {
        const rhoOil = pickAt([750, 800, 850, 700, 900, 600, 800, 750, 840, 920], r);
        const hOil = pickAt([20, 25, 20, 30, 40, 25, 35, 40, 25, 50], r);
        const hWat = (rhoOil * hOil) / 1000;
        return {
          type: "Numerical", topic: "U-Tube Manometer (Oil & Water)", diff: diffByRound(r),
          prompt: `In an open U-tube containing water (1000 kg/m³), a ${hOil} cm column of oil (${rhoOil} kg/m³) sits in the left arm. How tall is the balancing water column above the interface in the right arm?`,
          ans: `${hWat.toFixed(1)} cm`,
          wrong: [`${hOil.toFixed(1)} cm`, `${((1000 * hOil) / rhoOil).toFixed(1)} cm`, `${(hOil - hWat).toFixed(1)} cm`],
          explanation: `Equal pressure at the interface: ρ_oil h_oil = ρ_w h_w → h_w = (${rhoOil}/1000) × ${hOil} = ${hWat.toFixed(1)} cm.`
        };
      },
      // Gen 9: Elevated pipe Bernoulli P2 = P1 - rho*g*dy (same diameter)
      (r) => {
        const p1 = pickAt([250, 280, 300, 220, 260, 320, 240, 290, 310, 270], r);
        const dy = pickAt([5, 8, 10, 6, 4, 12, 7, 9, 15, 11], r);
        const p2 = p1 - (1000 * G * dy) / 1000;
        return {
          type: "Numerical", topic: "Bernoulli Elevation Pressure Drop", diff: diffByRound(r),
          prompt: `Water (1000 kg/m³) flows at constant speed through a uniform-diameter pipe from a basement (${p1} kPa) up ${dy} m to an upper floor (use g = 10 m/s²). What is the upstairs pressure?`,
          ans: `${p2.toFixed(0)} kPa`,
          wrong: [`${(p1 + 10 * dy).toFixed(0)} kPa`, `${p1.toFixed(0)} kPa`, `${(p1 - 5 * dy).toFixed(0)} kPa`],
          explanation: `Same diameter means v₁ = v₂, so kinetic terms cancel: P₂ = P₁ − ρgΔy = ${p1} − 10(${dy}) = ${p2.toFixed(0)} kPa.`
        };
      },
    ]
  );
})();
