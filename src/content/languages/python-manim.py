# Epicycles: a Fourier series draws the outline of a letter with
# rotating circles, each one centred on the one before
from manim import *

LETTER = "π"  # Or another letter without a hole: S, Z, ω
CIRCLES = 20  # The number of terms of the series

config.background_color = "#10141f"


class Fourier(Scene):
    """Rotating circles draw the outline of a letter."""

    def construct(self):
        letter = Text(LETTER, font="serif").set(height=6)[0]
        dots = [letter.point_from_proportion(i / 500) for i in range(500)]
        # The radius of each circle, and its turns per drawing
        sizes = np.fft.fft([x + y * 1j for x, y, _ in dots]) / 500
        turns = np.fft.fftfreq(500, 1 / 500)
        largest = np.argsort(-abs(sizes))[:CIRCLES]
        time = ValueTracker()

        def arms():
            angles = TAU * turns[largest] * time.get_value()
            steps = sizes[largest] * np.exp(1j * angles)
            joints = [complex_to_R3(z) for z in np.cumsum([0, *steps])]
            return VGroup(
                *(Circle(abs(s)).shift(a) for s, a in zip(steps, joints)),
                VMobject().set_points_as_corners(joints),
            )

        Circle.set_default(color=BLUE, stroke_width=2)
        machine = always_redraw(arms)
        pen = TracedPath(lambda: machine[-1].get_end())
        self.add(machine, pen.set_stroke(YELLOW, 8))
        self.play(time.animate(run_time=8, rate_func=linear).set_value(1))
        self.play(FadeOut(machine))
        self.wait()
