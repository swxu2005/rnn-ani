from manim import *
import numpy as np

# ── 颜色常量 ──
INPUT_COLOR = "#58C4DD"
HIDDEN_COLOR = "#83C167"
OUTPUT_COLOR = "#FC6255"
CROSS_TIME_COLOR = "#A6CF8C"
SIGNAL_COLOR = YELLOW
TIMELINE_COLOR = WHITE

# ── 结构常量 ──
N_INPUT = 3
N_HIDDEN = 6
N_OUTPUT = 3
NEURON_RADIUS = 0.18
LAYER_X = {"input": -3.0, "hidden": 0.0, "output": 3.0}
TIME_STEP_SPACING = 4.0

CHARS_IN = list("春眠不觉")
CHAR_OUT = "晓"


def neuron_y_positions(n, spread=2.5):
    if n == 1:
        return [0.0]
    return np.linspace(-spread, spread, n).tolist()


def build_layer_dots(n, x, z, color, spread=2.5):
    """创建一层神经元 (Dot3D, 轻量)。Y轴排列, Z轴区分时间步。"""
    dots = VGroup()
    for y in neuron_y_positions(n, spread):
        d = Dot3D(point=[x, y, z], radius=NEURON_RADIUS, color=color)
        d.set_opacity(0.92)
        dots.add(d)
    return dots


def build_connections(src_group, dst_group, color=WHITE, opacity=0.15, stroke_w=1.0):
    """创建两层之间的全连接线 (普通 Line, 快速)。"""
    lines = VGroup()
    for s in src_group:
        for d in dst_group:
            line = Line(
                start=s.get_center(),
                end=d.get_center(),
                stroke_width=stroke_w,
                stroke_color=color,
                stroke_opacity=opacity,
            )
            lines.add(line)
    return lines


class TimeStep:
    def __init__(self, index, z_offset):
        self.index = index
        self.z = z_offset
        self.input_layer = build_layer_dots(N_INPUT, LAYER_X["input"], self.z, INPUT_COLOR, spread=1.5)
        self.hidden_layer = build_layer_dots(N_HIDDEN, LAYER_X["hidden"], self.z, HIDDEN_COLOR, spread=2.5)
        self.output_layer = build_layer_dots(N_OUTPUT, LAYER_X["output"], self.z, OUTPUT_COLOR, spread=1.5)
        self.conn_ih = build_connections(self.input_layer, self.hidden_layer)
        self.conn_ho = build_connections(self.hidden_layer, self.output_layer)
        self.all = VGroup(
            self.input_layer, self.hidden_layer, self.output_layer,
            self.conn_ih, self.conn_ho,
        )


def build_cross_time_connections(prev_hidden, curr_hidden):
    return build_connections(prev_hidden, curr_hidden, color=CROSS_TIME_COLOR, opacity=0.12)


def signal_pulse(lines, scene, run_time=0.8):
    flashes = []
    for line in lines:
        flash_line = line.copy().set_stroke(color=SIGNAL_COLOR, opacity=0.8, width=2.5)
        flash = ShowPassingFlash(flash_line, time_width=0.4, run_time=run_time)
        flashes.append(flash)
    if flashes:
        scene.play(*flashes)


def glow_layer(layer, scene, run_time=0.4):
    anims_in = [d.animate.set_opacity(1).scale(1.3) for d in layer]
    anims_out = [d.animate.set_opacity(0.92).scale(1 / 1.3) for d in layer]
    scene.play(*anims_in, run_time=run_time)
    scene.play(*anims_out, run_time=run_time * 0.6)


class RNNUnfoldScene(ThreeDScene):

    def construct(self):
        self.camera.background_color = "#1a1a2e"
        self.time_steps = []
        self.cross_conns = []

        self.step1()
        self.step2()
        self.step3()
        self.step4()
        self.finale()

    # ────────────────────────── 步骤 1 ──────────────────────────
    def step1(self):
        self.set_camera_orientation(phi=0, theta=-PI / 2, zoom=1.0)

        ts = TimeStep(0, z_offset=0)
        self.time_steps.append(ts)

        self.play(FadeIn(ts.input_layer), run_time=0.8)
        self.play(FadeIn(ts.hidden_layer), run_time=0.8)
        self.play(FadeIn(ts.output_layer), run_time=0.8)

        lbl_in = Text("Input", font_size=20, color=GRAY_B).move_to([LAYER_X["input"], 2.2, 0])
        lbl_hid = Text("Hidden", font_size=20, color=GRAY_B).move_to([LAYER_X["hidden"], 3.2, 0])
        lbl_out = Text("Output", font_size=20, color=GRAY_B).move_to([LAYER_X["output"], 2.2, 0])
        self.labels = VGroup(lbl_in, lbl_hid, lbl_out)
        self.add_fixed_orientation_mobjects(*self.labels)
        self.play(FadeIn(self.labels), run_time=0.5)

        self.play(FadeIn(ts.conn_ih), FadeIn(ts.conn_ho), run_time=1.0)

        char_text = Text(CHARS_IN[0], font_size=36, color=WHITE)
        char_text.move_to([LAYER_X["input"] - 2.0, 0, 0])
        self.add_fixed_orientation_mobjects(char_text)
        self.play(FadeIn(char_text, shift=RIGHT), run_time=0.8)

        arrow_in = Arrow(
            start=char_text.get_center() + RIGHT * 0.3,
            end=np.array([LAYER_X["input"] - 0.3, 0, 0]),
            color=WHITE, stroke_width=2,
        )
        self.play(Create(arrow_in), run_time=0.6)

        glow_layer(ts.input_layer, self)
        signal_pulse(ts.conn_ih, self)
        glow_layer(ts.hidden_layer, self)
        signal_pulse(ts.conn_ho, self)
        glow_layer(ts.output_layer, self)

        self.wait(0.5)
        self.char_texts = [char_text]
        self.arrows_in = [arrow_in]

    # ────────────────────────── 步骤 2 ──────────────────────────
    def step2(self):
        self.move_camera(
            phi=60 * DEGREES, theta=-70 * DEGREES,
            zoom=0.55, frame_center=[0, 0, -2],
            run_time=2.5,
        )
        self.play(FadeOut(self.labels), run_time=0.5)
        self.build_timeline(n=2)

        ts = TimeStep(1, z_offset=-TIME_STEP_SPACING)
        self.time_steps.append(ts)
        self.play(FadeIn(ts.all), run_time=1.0)
        self.add_char_and_signal(ts, 1)

    # ────────────────────────── 步骤 3 ──────────────────────────
    def step3(self):
        self.move_camera(frame_center=[0, 0, -6], run_time=1.5)
        self.extend_timeline(3)

        ts = TimeStep(2, z_offset=-TIME_STEP_SPACING * 2)
        self.time_steps.append(ts)
        self.play(FadeIn(ts.all), run_time=1.0)
        self.add_char_and_signal(ts, 2)

    # ────────────────────────── 步骤 4 ──────────────────────────
    def step4(self):
        self.move_camera(frame_center=[0, 0, -10], run_time=1.5)
        self.extend_timeline(4)

        ts = TimeStep(3, z_offset=-TIME_STEP_SPACING * 3)
        self.time_steps.append(ts)
        self.play(FadeIn(ts.all), run_time=1.0)
        self.add_char_and_signal(ts, 3)

        out_text = Text(CHAR_OUT, font_size=48, color=GOLD)
        out_text.move_to([LAYER_X["output"] + 2.0, 0, ts.z])
        self.add_fixed_orientation_mobjects(out_text)
        arrow_out = Arrow(
            start=np.array([LAYER_X["output"] + 0.3, 0, ts.z]),
            end=out_text.get_center() + LEFT * 0.3,
            color=GOLD, stroke_width=2,
        )
        self.play(Create(arrow_out), run_time=0.6)
        self.play(FadeIn(out_text, scale=1.5), run_time=1.0)
        self.wait(0.5)

    # ────────────────────────── 尾声 ──────────────────────────
    def finale(self):
        self.move_camera(
            zoom=0.3, frame_center=[0, 0, -6],
            phi=55 * DEGREES, theta=-75 * DEGREES,
            run_time=2.5,
        )
        self.wait(2)

    # ────────────────────────── 辅助方法 ──────────────────────────
    def add_char_and_signal(self, ts, step_idx):
        prev_ts = self.time_steps[step_idx - 1]

        char_text = Text(CHARS_IN[step_idx], font_size=36, color=WHITE)
        char_text.move_to([LAYER_X["input"] - 2.0, 0, ts.z])
        self.add_fixed_orientation_mobjects(char_text)
        self.play(FadeIn(char_text, shift=RIGHT), run_time=0.8)

        arrow_in = Arrow(
            start=char_text.get_center() + RIGHT * 0.3,
            end=np.array([LAYER_X["input"] - 0.3, 0, ts.z]),
            color=WHITE, stroke_width=2,
        )
        self.play(Create(arrow_in), run_time=0.6)
        self.char_texts.append(char_text)
        self.arrows_in.append(arrow_in)

        cross_conn = build_cross_time_connections(prev_ts.hidden_layer, ts.hidden_layer)
        self.cross_conns.append(cross_conn)
        self.play(FadeIn(cross_conn), run_time=0.8)

        glow_layer(ts.input_layer, self)
        signal_pulse(ts.conn_ih, self, run_time=0.6)
        signal_pulse(cross_conn, self, run_time=0.6)
        glow_layer(ts.hidden_layer, self)
        signal_pulse(ts.conn_ho, self, run_time=0.6)
        glow_layer(ts.output_layer, self)

    def build_timeline(self, n):
        x_tl = -6.5
        z_start = 0.5
        z_end = -(n - 1) * TIME_STEP_SPACING - 0.5

        self.timeline_line = Line(
            start=[x_tl, 0, z_start], end=[x_tl, 0, z_end],
            stroke_width=2, stroke_color=TIMELINE_COLOR,
        )
        self.play(Create(self.timeline_line), run_time=0.8)

        self.tl_labels = VGroup()
        for i in range(n):
            z_pos = -i * TIME_STEP_SPACING
            tick = Line(
                start=[x_tl - 0.2, 0, z_pos], end=[x_tl + 0.2, 0, z_pos],
                stroke_width=1.5, stroke_color=TIMELINE_COLOR,
            )
            label = MathTex(f"t_{{{i + 1}}}", font_size=24, color=GRAY_B)
            label.move_to([x_tl - 0.7, 0, z_pos])
            self.add_fixed_orientation_mobjects(label)
            group = VGroup(tick, label)
            self.tl_labels.add(group)
            self.play(FadeIn(group), run_time=0.4)
        self.tl_n = n

    def extend_timeline(self, new_n):
        x_tl = -6.5
        z_end = -(new_n - 1) * TIME_STEP_SPACING - 0.5

        new_line = Line(
            start=[x_tl, 0, 0.5], end=[x_tl, 0, z_end],
            stroke_width=2, stroke_color=TIMELINE_COLOR,
        )
        self.play(Transform(self.timeline_line, new_line), run_time=0.5)

        for i in range(self.tl_n, new_n):
            z_pos = -i * TIME_STEP_SPACING
            tick = Line(
                start=[x_tl - 0.2, 0, z_pos], end=[x_tl + 0.2, 0, z_pos],
                stroke_width=1.5, stroke_color=TIMELINE_COLOR,
            )
            label = MathTex(f"t_{{{i + 1}}}", font_size=24, color=GRAY_B)
            label.move_to([x_tl - 0.7, 0, z_pos])
            self.add_fixed_orientation_mobjects(label)
            group = VGroup(tick, label)
            self.tl_labels.add(group)
            self.play(FadeIn(group), run_time=0.4)
        self.tl_n = new_n
