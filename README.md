# Basics of MicroPython

A slideshow talk introducing MicroPython, built with [Astro](https://astro.build), MDX and Tailwind CSS.

Code examples on the slides are live: Python snippets run in the cloud via [Codapi](https://codapi.org), and MicroPython snippets run on a real board connected over USB.

## Running

Requires Node.js 22+.

```sh
npm install
npm run dev
npm run build
npm run preview
```

## Live MicroPython

MicroPython editors talk to a board through the [Web Serial API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Serial_API), so use a compatible browser.

1. Flash MicroPython onto the board and connect it over USB.
2. Press **Run** in a MicroPython editor and pick the board's port.
3. The code is sent through the raw REPL at 115200 baud. Runs longer than 10s are interrupted with `Ctrl-C`.

Some examples assume a Raspberry Pi Pico (RP2040), e.g. the thermometer slide uses the internal temperature sensor on `ADC(4)` and a 5×5 NeoPixel matrix on `Pin(16)`.
