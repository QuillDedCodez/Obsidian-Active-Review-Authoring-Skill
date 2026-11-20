---
rv-category: physics/pressure
---
## DEFINITIONS

```rv-def
F = pick(1500, 3000)
A = pick(2, 4)
p = F / A ; ; "Pa"
d1 = rand(200, 350, 50)
d2 = rand(500, 700, 100)
d3 = rand(2000, 4000, 500)
```

## QUESTIONS
A force of $<<rv:val:F>>$ N acts on an area of $<<rv:val:A>>$ m².
Find the pressure.

## ANSWERS

```rv-answer
p:
min-sigfigs = 3
max-sigfigs = 3
unit-optional = false
```

<<rv:value:p>>

## DISTRACTORS
<<rv:val:d1>>
---
<<rv:val:d2>>
---
<<rv:val:d3>>
```rv-distract
d1 <- p
d2 <- p
d3 <- p
```

## EXPLANATIONS
Pressure is force per area: $p = <<rv:val:F>> / <<rv:val:A>> = <<rv:value:p>>$.
