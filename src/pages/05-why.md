---
layout: ../layouts/Slide.astro
title: Basics of MicroPython
page: 5
next: /06-code
prev: /04-devboards
---

### But why not just C/C++?

MicroPython lets developers **write** and **test** code much _**faster**_. Python is more readable than C/C++, and changes doesn't require you to recompile and reflash the firmware. This also makes updates simpler: changing your code only means replacing `.py` files. It also has a universal API across many boards.

> But that convencience comes with the cost of **lower speed**, **higher memory usage** and **less predictable timings**. _so pick the one, right tool._
