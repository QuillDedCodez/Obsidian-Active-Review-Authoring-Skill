---
rv-category: physics/energy
---
## DEFINITIONS

```rv-def
m = pick(2, 4, 5)
v = rand(3, 9, 1)
KE = \frac{1}{2} m v^2
d1 = rand(1, 8, 1)
d2 = rand(210, 260, 10)
d3 = rand(300, 400, 25)
```

## QUESTIONS
A mass of $<<rv:val:m>>$ kg moves at $<<rv:val:v>>$ m/s.
Find its kinetic energy in joules.

## ANSWERS
$<<rv:val:KE>>\ \text{J}$
---
<<rv:val:KE>> joules

## DISTRACTORS
<<rv:val:d1>>
---
<<rv:val:d2>>
---
<<rv:val:d3>>

## EXPLANATIONS
$$KE = \frac{1}{2}mv^2 = \frac{1}{2}(<<rv:val:m>>)(<<rv:val:v>>)^2 = <<rv:val:KE>>\ \text{J}$$
