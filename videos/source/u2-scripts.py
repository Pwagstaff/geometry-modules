import json
V={}
V['grid']=('Find a point on the grid',[
("A 3D grid on a dark table. A blue ball waits in the middle. The point (3, 2) is written on the board.","Every point on a grid has two numbers, like 3, 2. ^a1 They’re directions. They tell you how to walk there."),
("The ball sits where the two dark number lines cross. A label says origin, (0, 0).","^b1 Always start in the middle. This spot is called the origin. It’s 0, 0."),
("The 3 lights up. The ball rolls 3 squares to the right along the x-axis, counting 1, 2, 3.","^c1 The first number is x. It goes side to side, along the x-axis.|^c2 3 means go right 3. ^c3 1, ^c4 2, ^c5 3."),
("The 2 lights up. The ball climbs 2 squares up. A flag marks the point (3, 2).","^d1 The second number is y. It goes up and down, like the y-axis.|^d2 2 means go up 2. ^d3 1, ^d4 2. ^d5 That’s the point 3, 2."),
("Four arrows from the middle: right is plus x, left is minus x, up is plus y, down is minus y.","^e1 What if a number is negative? Go the other way.|^e2 Negative x goes left. ^e3 Negative y goes down."),
("The point (−4, 1). The ball rolls 4 to the left, then 1 up.","^f1 Try negative 4, 1. ^f2 Left 4. ^f3 Then up 1."),
("Two flags. (1, 4) is near the top. (4, 1) is far to the right.","^g1 Watch the order. 1, 4 and 4, 1 use the same numbers.|^g2 1, 4 is right 1, up 4. ^g3 4, 1 is right 4, up 1.|^g4 They’re different places, so x always goes first."),
("The point (−2, −3) is on the board. The grid is empty.","^h1 Your turn. Where is negative 2, negative 3? Point to it on the screen.<5>"),
("The ball rolls 2 to the left, then 3 down. A flag marks (−2, −3).","^i1 Left 2. ^i2 Then down 3. ^i3 There it is."),
("Three steps on the board.","^j1 Start in the middle. ^j2 Go left or right first. ^j3 Then go up or down.")])
V['slide']=('Follow a slide rule',[
("A blue triangle ABC on a 3D grid. The rule (x, y) → (x + 5, y − 3) is on the board.","This rule moves a shape. ^a1 x plus 5, y minus 3. It looks like algebra, but it’s really just directions."),
("The blue triangle is labeled original (pre-image). Point A glows at (−3, 2).","^b1 The blue triangle is the original, also called the pre-image. ^b2 Pick one corner. {A} is at negative 3, 2."),
("The + 5 lights up. A copy of the triangle lifts off and slides 5 squares right. On a number line, a marker moves from −3 to 2.","^c1 The first part is about x. Plus 5 means go right 5. ^c2|^c3 Start at negative 3 and add 5. You land on 2."),
("The − 3 lights up. The copy slides 3 squares down and lands. On a number line that goes up and down, a marker moves from 2 to −1.","^d1 The second part is about y. Minus 3 means go down 3. ^d2|^d3 Start at 2 and take away 3. You land on negative 1."),
("The orange triangle is labeled image. A′ is at (2, −1).","^e1 So the new point is at 2, negative 1. We call it {A} prime. ^e2 The orange triangle is the image. That’s the shape after the move."),
("Arrows show B and C also moving right 5 and down 3.","^f1 {B} and {C} do the same thing. Right 5, down 3.|^f2 Every corner moves the same way, so the shape never turns and never changes size."),
("The board shows four signs. Plus x: right. Minus x: left. Plus y: up. Minus y: down.","^g0 The sign tells you the direction.|For x, ^g1 plus is right, and ^g2 minus is left. For y, ^g3 plus is up, and ^g4 minus is down."),
("Point P is at (1, −2). The rule is (x, y) → (x − 4, y + 3).","^h1 Your turn. {P} is at 1, negative 2. The rule is x minus 4, y plus 3. Where does {P} land?<6>"),
("P moves 4 left and 3 up. P′ is at (−3, 1).","^i1 1 minus 4 is negative 3. ^i2 Negative 2 plus 3 is 1. ^i3 So {P} prime is at negative 3, 1."),
("Recap on the board.","^j1 First number, left or right. ^j2 Second number, up or down. ^j3 Every corner moves the same way.")])
V['rule']=('Write the rule for a slide',[
("A blue triangle ABC and an orange triangle A′B′C′ on a 3D grid. The rule on the board has two empty boxes.","The blue triangle slid over to the orange one. ^a1 What’s the rule? You only need one corner to find it."),
("A and A′ glow. A is at (−4, 3). A′ is at (1, 1).","^b1 Pick a corner and its match. {A} goes with {A} prime."),
("A pole stands on A. A marker counts 5 squares to the right.","^c1 Start on the blue one, the original. ^c2 Count across. 1, 2, 3, 4, 5 to the right.|^c3 So it’s x plus 5."),
("The marker counts 2 squares down and lands on A′.","^d1 Now count down. ^d2 1, 2. ^d3 So it’s y minus 2."),
("The rule fills in: (x, y) → (x + 5, y − 2). Below it, two boxes show 5 and −2.","^e1 That’s the rule. x plus 5, y minus 2.|^e2 If a problem gives you two boxes, type 5 and negative 2."),
("The marker starts on the orange triangle by mistake. The arrows point left 5 and up 2. A red X appears.","^f1 What if you start on the orange one by mistake? You’d get left 5, up 2. ^f2 That’s the way back. So always start on the original."),
("The grid fades. The board shows new minus old: 1 − (−4) = 5 and 1 − 3 = −2.","^g0 You can also subtract. New minus old.|^g1 For x, 1 minus negative 4. Taking away a negative is the same as adding, so ^g2 it’s 1 plus 4. 5.|^g3 For y, 1 minus 3 is negative 2. Same rule."),
("P is at (3, −2). P′ is at (−1, 1).","^h1 Your turn. {P} is at 3, negative 2. {P} prime is at negative 1, 1. What’s the rule?<7>"),
("Arrows count 4 left and 3 up. The rule reads (x, y) → (x − 4, y + 3).","^i1 It goes 4 left, ^i2 and 3 up. ^i3 So the rule is x minus 4, y plus 3."),
("Recap on the board.","^j1 Start on the original. ^j2 Count left or right. ^j3 Then count up or down.")])
V['flip']=('Flip over the x-axis or y-axis',[
("A blue triangle lies to the right of the y-axis on a 3D grid.","A reflection is a flip. Think about turning a page in a book. The page lifts, goes over the fold, and lands on the other side."),
("The y-axis lights up in pink. The triangle lifts like a page, turns over the y-axis, and lands on the left in orange.","^b1 Let’s flip this triangle over the y-axis. ^b2 The y-axis goes up and down. It’s the fold.|^b3 Watch. ^b4 It landed on the left."),
("A at (4, 1) and A′ at (−4, 1). Pink lines show 4 squares on each side of the fold. On the board, 4 becomes −4 and 1 stays.","^c1 Look at {A}. It was at 4, 1. ^c2 It was 4 to the right of the fold, so now it’s 4 to the left.|^c3 It’s just as high as before. So only the x number changed. ^c4 Negative 4, 1."),
("Now the x-axis lights up in pink. The triangle turns over it and lands below. A′ is at (4, −1).","^d1 Now flip the original over the x-axis. ^d2 This fold goes side to side.|^d3 This time it lands below. ^d4 {A} prime is at 4, negative 1. Only the y number changed."),
("The board compares the two flips. Over the y-axis, x changes. Over the x-axis, y changes.","^e0 This part can mix you up. ^e1 Flip over the y-axis, and the x number changes. ^e2 Flip over the x-axis, and the y number changes.|^e3 The letter in the name of the fold is the one that stays the same."),
("Point B is at (−3, 2), left of the y-axis. It flips to (3, 2).","^f1 What if the number is already negative? {B} is at negative 3, 2. Flip it over the y-axis.|^f2 It starts on the left, so it lands on the right. ^f3 Negative 3 turns into positive 3."),
("Point P is at (−2, −4). The x-axis is the fold.","^g1 Your turn. {P} is at negative 2, negative 4. Flip it over the x-axis. Where does it land?<6>"),
("P swings up over the x-axis and lands at (−2, 4).","^h1 The fold is the x-axis, so x stays negative 2. ^h2 y changes from negative 4 to 4. ^h3 {P} prime is at negative 2, 4."),
("Recap on the board.","^i1 Over the y-axis, change the sign of x. ^i2 Over the x-axis, change the sign of y.")])
V['mirror']=('Flip over a line like x = 3',[
("An empty 3D grid. The board says x = 3.","^a1 Where is the line x equals 3? A lot of people draw it the wrong way. Let’s build it."),
("Pink pegs drop onto the grid at (3, −2), (3, 0), (3, 2) and (3, 4). They line up, and a thin pink line is drawn through them. It has an arrow at each end.","^b1 Every point on this line has an x of 3. ^b2 3, negative 2. ^b3 3, 0. ^b4 3, 2. ^b5 3, 4.|^b6 They stack up and down. So x equals 3 goes up and down."),
("A blue triangle ABC. A is at (1, 2). Two steps are counted from A to the line.","^c1 Here’s {A}, at 1, 2. How far is it from the line? ^c2 1, 2. It’s 2 away."),
("Two more steps are counted past the line. A′ lands at (5, 2).","^d1 Now go 2 past the line, on the other side. ^d2 1, 2. ^d3 {A} prime is at 5, 2.|We went straight across, so y didn’t change."),
("B is at (4, −1), on the other side of the line. B′ lands at (2, −1). C is on the line and stays at (3, 4). Then the whole triangle flips.","^e1 {B} starts on the other side. It’s 1 past the line, so it lands 1 before it, ^e2 at 2, negative 1.|^e3 {C} is right on the line, so it stays put. ^e4 There’s the whole flip."),
("The line goes away. Pegs drop at (−4, −1), (0, −1) and (4, −1). A thin pink line goes side to side through them.","^f1 Now try y equals negative 1. ^f2 Every point on this line has a y of negative 1. ^f3 They sit side by side. So this line goes side to side."),
("Point D is at (−3, 2), 3 squares above the line. D′ lands 3 squares below, at (−3, −4).","^g1 {D} is 3 above the line, so ^g2 it lands 3 below. Negative 3, negative 4. ^g3 This time only the y number changed."),
("The board says: Don’t just change the sign. Count.","^h1 Don’t just change the sign. That only works for the x-axis and the y-axis. ^h2 For any other line, count."),
("Point P is at (5, 3). The line x = 2 stands on the grid.","^i1 Your turn. Flip {P} over the line x equals 2. {P} is at 5, 3.<7>"),
("P goes 3 to the line and 3 past it. P′ is at (−1, 3).","^j1 It’s 3 away from the line. ^j2 Go 3 past it. ^j3 {P} prime is at negative 1, 3."),
("Recap on the board.","^k1 Find the line. ^k2 Count to it. ^k3 Go the same number past it.")])
V['turn']=('Turn 90° around the origin',[
("A 3D clock. Its hand sweeps clockwise, then back the other way.","Which way do you turn? ^a1 Clockwise is the way clock hands move. ^a2 Counterclockwise is the other way."),
("A pin sits at the origin. A straight arm goes from the pin to corner A of a blue triangle and stays joined there. The arm swings a quarter turn counterclockwise, pulling the triangle with it. The triangle lands in orange.","^b1 Now picture a pin in the middle of the grid, at the origin. ^b2 An arm connects the pin to corner {A}.|^b3 90 degrees is a quarter turn. ^b4 The pin stays put, and everything swings around it."),
("The triangle fades. Two sticks show the path to B: 4 to the right and 1 up. B is at (4, 1).","^c1 Let’s see what happens to the numbers. {B} is at 4, 1. ^c2 That’s right 4, ^c3 and up 1. Here’s that path, made of two sticks."),
("The two sticks turn a quarter turn counterclockwise. The long stick now points up. The short one points left. B′ is at (−1, 4).","^d1 Turn the sticks counterclockwise. ^d2 Right 4 turns into up 4. ^d3 Up 1 turns into left 1.|^d4 So {B} prime is at negative 1, 4."),
("On the board, 4 and 1 trade places. Then a minus sign lands in front of the new x.","^e1 There’s the pattern. ^e2 First, the numbers swap. 4, 1 becomes 1, 4. ^e3 Then the new x changes sign."),
("The sticks go back and turn clockwise. The long stick points down. The short one points right. B′ is at (1, −4).","^f1 Now go clockwise. ^f2 Right 4 turns into down 4, and up 1 turns into right 1. ^f3 So it lands at 1, negative 4.|^f4 It’s still a swap. But this time, the new y changes sign."),
("Point Q is at (−3, 2). On the board: swap to (2, −3), then −3 becomes 3. Q′ lands at (2, 3).","^g1 What if there’s already a negative? {Q} is at negative 3, 2. Turn it clockwise.|^g2 Swap. 2, negative 3. ^g3 The new y is negative 3. Change its sign, and it’s 3. ^g4 So it lands at 2, 3."),
("Point P is at (2, 4). An arrow shows counterclockwise.","^h1 Your turn. {P} is at 2, 4. Turn it 90 degrees counterclockwise. Where does it land?<7>"),
("Swap to (4, 2), then the new x becomes −4. P′ lands at (−4, 2).","^i1 Swap. 4, 2. ^i2 Change the sign of the new x. ^i3 Negative 4, 2."),
("Recap on the board.","^j1 For 90 degrees, swap. Then change one sign. ^j2 Counterclockwise, the new x. ^j3 Clockwise, the new y.")])
V['half']=('Turn 180° or 270°',[
("A straight arm joins a pin at the origin to corner A of a blue triangle. The board counts quarter turns: 90°, 180°, 270°.","^a1 One quarter turn is 90 degrees. ^a2 Two of them make 180. ^a3 Three make 270."),
("The arm clicks through two quarter turns. The triangle lands across from where it started.","^b1 Let’s do 180. ^b2 One. ^b3 Two. ^b4 It’s a half turn, so it ends up straight across the middle."),
("B goes from (4, 1) to (−4, −1). A minus sign lands in front of each number.","^c1 {B} was at 4, 1. ^c2 Now it’s at negative 4, negative 1. ^c3 Both signs changed. Nothing swapped."),
("Two arms leave the start, one each way. They meet in the same place.","^d1 What if you turn the other way? ^d2 You land in the same place. So for 180, the direction doesn’t matter."),
("The arm clicks through three quarter turns clockwise. The triangle lands at the upper left, with B at (−1, 4).","^e1 Now 270, clockwise. ^e2 One. ^e3 Two. ^e4 Three. That’s the long way around."),
("From the start, a second arm goes one quarter turn counterclockwise. It lands on the same spot.","^f1 Here’s the short way. ^f2 Go one quarter turn the other way. ^f3 It’s the same spot."),
("The board says: 270° clockwise = 90° counterclockwise. 270° counterclockwise = 90° clockwise.","^g1 So 270 clockwise is the same as 90 counterclockwise. ^g2 And 270 counterclockwise is the same as 90 clockwise."),
("Point P is at (3, −2). The board says 180°.","^h1 Your turn. {P} is at 3, negative 2. Turn it 180 degrees.<5>"),
("P swings across the origin to (−3, 2).","^i1 Change both signs. ^i2 It lands at negative 3, 2."),
("The board asks: 270° counterclockwise is the same as what?","^j1 One more. What’s the short way to do 270 counterclockwise?<4>"),
("The answer appears: 90° clockwise.","^k1 90 degrees clockwise."),
("Recap on the board.","^l1 For 180, change both signs. ^l2 For 270, do 90 the other way.")])
V['grow']=('Make a shape bigger',[
("A blue triangle sits around the middle of a 3D grid.","A dilation changes the size of a shape. But where does the new shape go? ^a1 Strings can show us."),
("Strings stretch from the origin to corners A, B and C.","^b1 This dilation is centered at the origin. ^b2 So stretch a string from the origin to each corner."),
("The scale factor is 3. Each string grows to 3 times as long, one length at a time. The orange triangle lands on the ends of the strings.","^c1 The scale factor is 3. That means 3 times as far from the center.|^c2 1. ^c3 2. ^c4 3. ^c5 Now connect the ends. That’s the image."),
("B goes from (2, −1) to (6, −3). The board shows 2 × 3 = 6 and −1 × 3 = −3.","^d1 Look at {B}. It was at 2, negative 1. ^d2 Multiply both numbers by 3. ^d3 6, negative 3."),
("The bottom side goes from 3 to 9.","^e1 The sides grow too. ^e2 This one was 3 long. ^e3 Now it’s 9.|^e4 The angles didn’t change. It’s the same shape in a new size. That’s called similar."),
("A gray triangle shows what happens with adding 3. It only slides. A red X appears.","^f1 Here’s a common mistake. Adding 3 to each number. ^f2 That just slides the shape. It doesn’t grow. ^f3 So multiply."),
("Point P is at (−3, 2). The scale factor is 2.","^g1 Your turn. {P} is at negative 3, 2. The scale factor is 2, centered at the origin. Where does {P} land?<6>"),
("The string grows to twice as long. P′ is at (−6, 4).","^h1 Negative 3 times 2 is negative 6. ^h2 2 times 2 is 4. ^h3 {P} prime is at negative 6, 4."),
("Recap on the board.","^i1 A scale factor bigger than 1 makes the shape bigger. ^i2 Multiply both numbers by the scale factor.")])
V['shrink']=('Shrink with a fraction',[
("A large blue triangle around the middle of a 3D grid, with strings from the origin to each corner. The board says scale factor 1/2.","The scale factor is one half. ^a1 Will the triangle get bigger, or smaller? Look at the strings, and take a guess.<3>"),
("Each string is cut in half. A small orange triangle lands on the halfway points.","^b1 Smaller. ^b2 Each corner only goes half as far from the center. ^b3 There’s the image."),
("C goes from (−4, 4) to (−2, 2). The board shows −4 ÷ 2 = −2 and 4 ÷ 2 = 2.","^c1 Look at {C}. Negative 4, 4. ^c2 Half of negative 4 is negative 2. ^c3 Half of 4 is 2.|^c4 Multiplying by one half is the same as dividing by 2."),
("The board lists: 1/2, divide by 2. 1/3, divide by 3. 1/4, divide by 4.","^d1 It works for other fractions too. ^d2 For one third, divide by 3. ^d3 For one fourth, divide by 4."),
("Point Q is at (−6, 3). The scale factor is 1/3. Q′ lands at (−2, 1).","^e1 Try {Q}, at negative 6, 3, with a scale factor of one third.|^e2 Negative 6 divided by 3 is negative 2. ^e3 3 divided by 3 is 1. ^e4 It lands at negative 2, 1."),
("The string from the origin to Q glows. Q′ is on it, closer to the middle.","^f1 Here’s a quick check. ^f2 The new point should be on the same string, closer to the middle. If it isn’t, look at your signs."),
("Point P is at (6, −2). The scale factor is 1/2.","^g1 Your turn. {P} is at 6, negative 2. The scale factor is one half.<6>"),
("P′ lands at (3, −1).","^h1 6 divided by 2 is 3. ^h2 Negative 2 divided by 2 is negative 1. ^h3 {P} prime is at 3, negative 1."),
("Recap on the board.","^i1 A scale factor between 0 and 1 makes the shape smaller. ^i2 To multiply by one half, divide by 2.")])
V['scale']=('Find the scale factor',[
("A blue triangle and a larger orange triangle on a dark table. They have the same shape.","These triangles are the same shape in two sizes. ^a1 The blue one is the original. That’s the one you start with. ^a2 The orange one is the image.|^a3 What number turns blue into orange?"),
("The bottom sides light up. The blue one is 4. The orange one is 6.","^b1 First, match two sides. ^b2 The bottom goes with the bottom. 4 and 6."),
("The 6 and the 4 lift off and land on the board as 6 over 4.","^c1 Now divide. Image over original. ^c2 6 over 4. The new number goes on top."),
("Both numbers are divided by 2. The fraction becomes 3 over 2.","^d1 Make it simpler. ^d2 2 goes into both. ^d3 So the scale factor is 3 over 2."),
("The blue side splits into 2 equal blocks. The orange side is covered by 3 of those blocks.","^e1 What does 3 over 2 look like? ^e2 Cut the blue side into 2 equal blocks. ^e3 The orange side is 3 of those blocks."),
("The left sides light up: 2 and 3. The board shows 3 over 2 again, with a check mark.","^f1 Check with another side. ^f2 3 over 2. It matches."),
("The colors switch. Now the large triangle is blue and the small one is orange. The board shows 4 over 6, then 2 over 3.","^g1 Now switch. The big one is the original, and the image is smaller.|^g2 It’s still image over original. 4 over 6. ^g3 That’s 2 over 3. ^g4 It’s less than 1, so the shape shrinks. That makes sense."),
("A banner has a 10 inch side. A sticker copy has a 4 inch side.","^h1 Your turn. A 10 inch banner is copied to make a 4 inch sticker. What’s the scale factor?<7>"),
("The board shows 4 over 10, then 2 over 5.","^i1 The banner is the original, so it goes on the bottom. 4 over 10. ^i2 Divide both by 2. ^i3 2 over 5."),
("Recap on the board.","^j1 Put the image over the original. ^j2 Simplify. ^j3 Bigger than 1 grows. Smaller than 1 shrinks.")])
V['name']=('Which move was it?',[
("A blue block shaped like the letter F.","Four moves can change this F. Each one leaves a clue. ^a1 The blue F is the original, or pre-image. Ask these questions in order."),
("A smaller orange F appears. The board says: New size? Dilation.","^b1 First, is it a new size? ^b2 This one is smaller. ^b3 So it’s a dilation. No other move changes the size."),
("An orange F lifts, turns over like a page and lands backwards. The board says: Flipped? Reflection.","^c1 Next, is it flipped? ^c2 Watch it turn over. ^c3 Now the F is backwards. ^c4 That’s a reflection."),
("An orange F spins flat on the table and lands on its side. The board says: Turned? Rotation.","^d1 Is it turned? ^d2 This F is on its side, but it isn’t backwards. ^d3 It’s a rotation."),
("An orange F slides across the table. The board says: None of these? Translation.","^e1 None of those? ^e2 Then it just slid. ^e3 It’s a translation."),
("Two upside-down orange Fs. Each one is spun a half turn. The first one reads as an F. The second one is backwards.","^f1 These two are tricky. Both are upside down. ^f2 Spin them both back around.|^f3 This one is a normal F, so it was only turned. ^f4 This one is backwards. It was flipped."),
("A blue triangle ABC and an orange triangle A′B′C′. A fingertip traces A, B, C around each one. The arrows go opposite ways.","^g1 A triangle isn’t a letter, so use its corners. ^g2 Go from {A} to {B} to {C}. On the blue one, that’s counterclockwise. ^g3 On the orange one, it’s clockwise.|^g4 It goes the other way around, so it was flipped."),
("A new pair of triangles. Arrows show the order of the corners on each one.","^h1 Your turn. Look at the size, and look at which way the corners go around. Was it a slide, a flip, a turn, or a new size?<7>"),
("The orange triangle spins into the blue one’s direction. The answer: a turn.","^i1 It’s the same size. ^i2 The corners go the same way around, so it’s not a flip. ^i3 But it points a new way. It was turned."),
("The four questions on the board.","^j1 New size? ^j2 Flipped? ^j3 Turned? ^j4 If not, it just slid.")])
V['order']=('Two moves in a row',[
("A blue triangle ABC on a 3D grid.","A sequence is two or more moves in order. ^a1 Each move starts where the last one ended."),
("Move 1: the triangle turns over the x-axis like a page. A goes from (1, 2) to (1, −2).","^b1 Move 1. Flip over the x-axis. ^b2 {A} goes from 1, 2 to 1, negative 2."),
("Move 2: the flipped triangle slides 1 up. A′ is at (1, −1).","^c1 Move 2. Slide 1 up. ^c2 Don’t go back to the blue one. Start from here. ^c3 {A} prime ends at 1, negative 1."),
("A green outline marks where it landed. The triangle goes back to the start.","^d1 Let’s mark that spot in green. ^d2 Now do the same two moves in the other order."),
("The triangle slides 1 up first, to (1, 3). Then it turns over the x-axis and lands at (1, −3), below the green outline.","^e1 Slide 1 up first. {A} is at 1, 3. ^e2 Then flip. ^e3 Now it’s at 1, negative 3."),
("The orange triangle and the green outline are in different places.","^f1 It’s a different spot. ^f2 Going up first put it farther from the fold, so it landed farther away on the other side. ^f3 So the order matters."),
("Point P is at (2, 1). Move 1: slide 3 left. Move 2: flip over the y-axis.","^g1 Your turn. {P} is at 2, 1. First, slide it 3 left. Then flip it over the y-axis. Where does it end up?<8>"),
("P slides to (−1, 1), then flips to (1, 1).","^h1 3 left puts it at negative 1, 1. ^h2 Then the flip puts it at 1, 1."),
("Recap on the board.","^i1 Do the first move. ^i2 Write down where you are. ^i3 Do the next move from there.")])
V['find']=('Find the sequence',[
("A blue triangle ABC at the upper right. A dashed orange target A′B′C′ at the lower left.","How do you get from the blue triangle to the orange target? ^a1 Ask four questions, one at a time."),
("AB and A′B′ light up. Both are 2 long.","^b1 One. Is it a new size? ^b2 This side is 2 long. ^b3 So is its match. ^b4 No, it’s the same size."),
("Arrows trace A, B, C around each triangle. They go opposite ways.","^c1 Two. Is it flipped? ^c2 On the blue one, the corners go counterclockwise. ^c3 On the target, they go clockwise. ^c4 Yes, it’s flipped."),
("A to B points right on the blue triangle and left on the target. The triangle turns over the y-axis.","^d1 {A} to {B} points right here, but left on the target. ^d2 So flip it left to right, ^d3 over the y-axis."),
("The flipped triangle and the target point the same way.","^e1 Three. Is it turned? ^e2 Now they both point the same way. No turn."),
("A glows at (−1, 1). The target A′ is at (−2, −4). The triangle slides 1 left and 5 down.","^f1 Four. Slide it into place. ^f2 Start from where {A} is now. ^f3 1 left, ^f4 and 5 down. ^f5 It fits."),
("The board lists the sequence. 1: Reflect over the y-axis. 2: Translate 1 left and 5 down.","^g1 That’s the sequence. Reflect over the y-axis, ^g2 then translate 1 left and 5 down."),
("A new blue triangle and target. Arrows show the corners go the same way around on both. AB points right. A′B′ points up.","^h1 Your turn. These are the same size, and the corners go the same way around. But look at {A} to {B}. It points right, and on the target it points up. What’s the first move?<7>"),
("The triangle turns a quarter turn counterclockwise, then slides into the target.","^i1 It’s a turn. ^i2 90 degrees counterclockwise takes right to up. ^i3 Then slide it into place."),
("The four questions on the board.","^j1 Size, ^j2 flip, ^j3 turn, ^j4 then slide.")])
for k,(t,b) in V.items():
    open(f'say/u2-{k}.js','w').write('export default{title:'+json.dumps(t,ensure_ascii=False)+',beats:[\n'+',\n'.join('{see:'+json.dumps(a,ensure_ascii=False)+',say:'+json.dumps(c,ensure_ascii=False)+'}' for a,c in b)+']};\n')
