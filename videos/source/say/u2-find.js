export default{title:"Find the sequence",beats:[
{see:"A blue triangle ABC at the upper right. A dashed orange target A′B′C′ at the lower left.",say:"How do you get from the blue triangle to the orange target? ^a1 Ask four questions, one at a time."},
{see:"AB and A′B′ light up. Both are 2 long.",say:"^b1 One. Is it a new size? ^b2 This side is 2 long. ^b3 So is its match. ^b4 No, it’s the same size."},
{see:"Arrows trace A, B, C around each triangle. They go opposite ways.",say:"^c1 Two. Is it flipped? ^c2 On the blue one, the corners go counterclockwise. ^c3 On the target, they go clockwise. ^c4 Yes, it’s flipped."},
{see:"A to B points right on the blue triangle and left on the target. The triangle turns over the y-axis.",say:"^d1 {A} to {B} points right here, but left on the target. ^d2 So flip it left to right, ^d3 over the y-axis."},
{see:"The flipped triangle and the target point the same way.",say:"^e1 Three. Is it turned? ^e2 Now they both point the same way. No turn."},
{see:"A glows at (−1, 1). The target A′ is at (−2, −4). The triangle slides 1 left and 5 down.",say:"^f1 Four. Slide it into place. ^f2 Start from where {A} is now. ^f3 1 left, ^f4 and 5 down. ^f5 It fits."},
{see:"The board lists the sequence. 1: Reflect over the y-axis. 2: Translate 1 left and 5 down.",say:"^g1 That’s the sequence. Reflect over the y-axis, ^g2 then translate 1 left and 5 down."},
{see:"A new blue triangle and target. Arrows show the corners go the same way around on both. AB points right. A′B′ points up.",say:"^h1 Your turn. These are the same size, and the corners go the same way around. But look at {A} to {B}. It points right, and on the target it points up. What’s the first move?<7>"},
{see:"The triangle turns a quarter turn counterclockwise, then slides into the target.",say:"^i1 It’s a turn. ^i2 90 degrees counterclockwise takes right to up. ^i3 Then slide it into place."},
{see:"The four questions on the board.",say:"^j1 Size, ^j2 flip, ^j3 turn, ^j4 then slide."}]};
