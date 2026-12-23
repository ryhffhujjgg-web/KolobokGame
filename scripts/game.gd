extends Node3D

const PLAYER_SPEED := 7.0
const JUMP_VELOCITY := 8.5
const WORLD_LENGTH := 180.0
var player: CharacterBody3D
var camera: Camera3D
var move_axis := Vector2.ZERO
var touch_origin := Vector2.ZERO
var active_touch := -1
var joy_center := Vector2(115, 0)
var jump_requested := false
var dash_requested := false
var ui_layer: CanvasLayer
var joy_base: ColorRect
var joy_knob: ColorRect
var message_label: Label
var world_time := 0.0

func _ready() -> void:
    _build_environment()
    _build_world()
    _build_player()
    _build_hud()
    _set_message("ЛЕСНАЯ ТРОПИНКА  •  МИР 1")

func _build_environment() -> void:
    var env := Environment.new()
    env.background_mode = Environment.BG_SKY
    var sky := Sky.new()
    var sky_mat := ProceduralSkyMaterial.new()
    sky_mat.sky_top_color = Color(0.10, 0.22, 0.28)
    sky_mat.sky_horizon_color = Color(0.72, 0.78, 0.67)
    sky_mat.ground_bottom_color = Color(0.08, 0.12, 0.08)
    sky_mat.ground_horizon_color = Color(0.30, 0.36, 0.25)
    sky.sky_material = sky_mat
    env.sky = sky
    env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
    env.ambient_light_color = Color(0.60, 0.68, 0.62)
    env.ambient_light_energy = 0.65
    env.tonemap_mode = Environment.TONE_MAPPER_FILMIC
    env.fog_enabled = true
    env.fog_light_color = Color(0.55, 0.64, 0.54)
    env.fog_density = 0.008
    var world_env := WorldEnvironment.new()
    world_env.environment = env
    add_child(world_env)
    var sun := DirectionalLight3D.new()
    sun.rotation_degrees = Vector3(-48, -28, 0)
    sun.light_energy = 1.35
    sun.shadow_enabled = true
    sun.directional_shadow_max_distance = 65.0
    add_child(sun)

func _mat(color: Color, roughness := 0.9) -> StandardMaterial3D:
    var m := StandardMaterial3D.new()
    m.albedo_color = color
    m.roughness = roughness
    return m

func _box(parent: Node3D, size: Vector3, pos: Vector3, material: Material) -> MeshInstance3D:
    var mesh := BoxMesh.new()
    mesh.size = size
    var node := MeshInstance3D.new()
    node.mesh = mesh
    node.material_override = material
    node.position = pos
    parent.add_child(node)
    return node

func _sphere(parent: Node3D, radius: float, pos: Vector3, material: Material) -> MeshInstance3D:
    var mesh := SphereMesh.new()
    mesh.radius = radius
    mesh.height = radius * 2.0
    mesh.radial_segments = 24
    mesh.rings = 16
    var node := MeshInstance3D.new()
    node.mesh = mesh
    node.material_override = material
    node.position = pos
    parent.add_child(node)
    return node

func _terrain_height(x: float, z: float) -> float:
    # Мягкие холмы по краям тропы; центральный коридор остаётся проходимым.
    var waves := sin(x * 0.12 + z * 0.035) * 0.45
    waves += cos(z * 0.09 - x * 0.04) * 0.32
    waves += sin((x + z) * 0.055) * 0.25
    return waves * smoothstep(3.0, 18.0, abs(x))

func _build_world() -> void:
    var grass := _mat(Color(0.16, 0.29, 0.15))
    var path_mat := _mat(Color(0.42, 0.32, 0.20))
    var trunk_mat := _mat(Color(0.22, 0.13, 0.075))
    var leaf_a := _mat(Color(0.10, 0.28, 0.14))
    var leaf_b := _mat(Color(0.17, 0.37, 0.18))

    # Сетка рельефа создаётся один раз и используется также для физической коллизии.
    var terrain_tool := SurfaceTool.new()
    terrain_tool.begin(Mesh.PRIMITIVE_TRIANGLES)
    var collision_faces := PackedVector3Array()
    var x_steps := 72
    var z_steps := 144
    var x_size := 90.0
    var x_step := x_size / float(x_steps)
    var z_step := WORLD_LENGTH / float(z_steps)
    for zi in range(z_steps):
        var z0 := -float(zi) * z_step
        var z1 := -float(zi + 1) * z_step
        for xi in range(x_steps):
            var x0 := -x_size * 0.5 + float(xi) * x_step
            var x1 := x0 + x_step
            var p00 := Vector3(x0, _terrain_height(x0, z0), z0)
            var p10 := Vector3(x1, _terrain_height(x1, z0), z0)
            var p01 := Vector3(x0, _terrain_height(x0, z1), z1)
            var p11 := Vector3(x1, _terrain_height(x1, z1), z1)
            for point in [p00, p10, p01, p10, p11, p01]:
                terrain_tool.add_vertex(point)
                collision_faces.append(point)
    terrain_tool.generate_normals()
    var terrain_mesh := terrain_tool.commit()
    var terrain := MeshInstance3D.new()
    terrain.name = "RollingHillsTerrain"
    terrain.mesh = terrain_mesh
    terrain.material_override = grass
    terrain.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
    add_child(terrain)

    var terrain_body := StaticBody3D.new()
    terrain_body.name = "TerrainCollision"
    var terrain_collision := CollisionShape3D.new()
    var terrain_shape := ConcavePolygonShape3D.new()
    terrain_shape.set_faces(collision_faces)
    terrain_collision.shape = terrain_shape
    terrain_body.add_child(terrain_collision)
    add_child(terrain_body)

    # Старая центральная тропа сохранена; рельеф плавно сходит к её уровню.
    _box(self, Vector3(7, 0.06, WORLD_LENGTH), Vector3(0, -0.08, -WORLD_LENGTH * 0.5), path_mat)

    var rng := RandomNumberGenerator.new()
    rng.seed = 42017
    for i in range(90):
        var z := -rng.randf_range(3.0, WORLD_LENGTH - 2.0)
        for side in [-1.0, 1.0]:
            var x := side * rng.randf_range(5.5, 23.0)
            var ground_y := _terrain_height(x, z)
            var tree := Node3D.new()
            tree.position = Vector3(x, ground_y, z)
            add_child(tree)
            var h := rng.randf_range(3.0, 6.0)
            var trunk := _box(tree, Vector3(0.55, h, 0.55), Vector3(0, h * 0.5, 0), trunk_mat)
            trunk.rotation.z = rng.randf_range(-0.06, 0.06)
            var crown := _sphere(tree, rng.randf_range(1.7, 2.5), Vector3(0, h + 0.8, 0), leaf_a if i % 2 == 0 else leaf_b)
            crown.scale = Vector3(1.0, 1.2, 1.0)

    for i in range(110):
        var z := -rng.randf_range(2.0, WORLD_LENGTH)
        var x := rng.randf_range(-4.3, 4.3)
        if abs(x) > 3.5:
            continue
        var stone_y := _terrain_height(x, z)
        var stone := _sphere(self, rng.randf_range(0.12, 0.28), Vector3(x, stone_y + 0.08, z), _mat(Color(0.34, 0.36, 0.30)))
        stone.scale = Vector3(1.4, 0.45, 0.9)

func _build_player() -> void:
    player = CharacterBody3D.new()
    player.name = "Kolobok"
    player.position = Vector3(0, 1.0, 3.0)
    add_child(player)
    var shape := CollisionShape3D.new()
    var capsule := CapsuleShape3D.new()
    capsule.radius = 0.55
    capsule.height = 1.3
    shape.shape = capsule
    shape.position.y = 0.65
    player.add_child(shape)
    var gold := _mat(Color(0.96, 0.67, 0.20), 0.42)
    var body := _sphere(player, 0.62, Vector3(0, 0.68, 0), gold)
    body.scale = Vector3(1.0, 0.94, 0.82)
    var white := _mat(Color(1.0, 0.96, 0.82), 0.3)
    var black := _mat(Color(0.035, 0.025, 0.02), 0.25)
    for x in [-0.22, 0.22]:
        _sphere(player, 0.115, Vector3(x, 0.86, -0.49), white)
        _sphere(player, 0.052, Vector3(x, 0.86, -0.585), black)
    var smile := _box(player, Vector3(0.25, 0.035, 0.035), Vector3(0, 0.48, -0.57), black)
    smile.rotation.z = 0.08
    camera = Camera3D.new()
    camera.position = Vector3(0, 4.0, 7.5)
    camera.rotation_degrees = Vector3(-17, 0, 0)
    camera.current = true
    player.add_child(camera)

func _build_hud() -> void:
    ui_layer = CanvasLayer.new()
    add_child(ui_layer)
    var top := PanelContainer.new()
    top.position = Vector2(18, 18)
    top.add_theme_stylebox_override("panel", _panel_style(Color(0.035, 0.07, 0.055, 0.82), Color(0.88, 0.66, 0.24)))
    ui_layer.add_child(top)
    message_label = Label.new()
    message_label.text = "МИР 1/20  •  ⭐ 0  •  ♥ 3"
    message_label.add_theme_font_size_override("font_size", 22)
    message_label.add_theme_color_override("font_color", Color(1.0, 0.91, 0.68))
    top.add_child(message_label)
    joy_base = ColorRect.new()
    joy_base.size = Vector2(132, 132)
    joy_base.position = Vector2(28, get_viewport().get_visible_rect().size.y - 160)
    joy_base.color = Color(0.75, 0.84, 0.73, 0.22)
    joy_base.mouse_filter = Control.MOUSE_FILTER_IGNORE
    ui_layer.add_child(joy_base)
    joy_knob = ColorRect.new()
    joy_knob.size = Vector2(54, 54)
    joy_knob.position = joy_base.position + Vector2(39, 39)
    joy_knob.color = Color(0.93, 0.80, 0.50, 0.88)
    joy_knob.mouse_filter = Control.MOUSE_FILTER_IGNORE
    ui_layer.add_child(joy_knob)
    _make_button("ПРЫЖОК", Vector2(-190, -132), Vector2(150, 70), _on_jump)
    _make_button("РЫВОК", Vector2(-355, -132), Vector2(140, 70), _on_dash)

func _panel_style(bg: Color, border: Color) -> StyleBoxFlat:
    var s := StyleBoxFlat.new()
    s.bg_color = bg
    s.border_color = border
    s.set_border_width_all(2)
    s.set_corner_radius_all(10)
    s.content_margin_left = 14
    s.content_margin_right = 14
    s.content_margin_top = 9
    s.content_margin_bottom = 9
    return s

func _make_button(caption: String, offset: Vector2, size: Vector2, callback: Callable) -> void:
    var b := Button.new()
    b.text = caption
    b.size = size
    b.position = Vector2(get_viewport().get_visible_rect().size.x, get_viewport().get_visible_rect().size.y) + offset - size
    b.add_theme_font_size_override("font_size", 18)
    b.add_theme_color_override("font_color", Color(0.12, 0.09, 0.04))
    b.add_theme_stylebox_override("normal", _panel_style(Color(0.88, 0.66, 0.25, 0.94), Color(1.0, 0.86, 0.48)))
    b.add_theme_stylebox_override("pressed", _panel_style(Color(0.65, 0.43, 0.13), Color(1.0, 0.86, 0.48)))
    b.pressed.connect(callback)
    ui_layer.add_child(b)

func _on_jump() -> void:
    jump_requested = true

func _on_dash() -> void:
    dash_requested = true

func _set_message(value: String) -> void:
    if is_instance_valid(message_label):
        message_label.text = value

func _unhandled_input(event: InputEvent) -> void:
    if event is InputEventScreenTouch:
        if event.pressed and event.position.x < get_viewport().get_visible_rect().size.x * 0.45:
            active_touch = event.index
            touch_origin = event.position
            _update_joystick(event.position)
        elif not event.pressed and event.index == active_touch:
            active_touch = -1
            move_axis = Vector2.ZERO
            _update_joystick(touch_origin)
    elif event is InputEventScreenDrag and event.index == active_touch:
        _update_joystick(event.position)
    elif event is InputEventKey:
        if event.keycode == KEY_SPACE and event.pressed and not event.echo:
            jump_requested = true
        if event.keycode == KEY_SHIFT and event.pressed and not event.echo:
            dash_requested = true

func _update_joystick(pos: Vector2) -> void:
    var center := Vector2(94, get_viewport().get_visible_rect().size.y - 94)
    var delta := pos - center
    move_axis = (delta / 58.0).limit_length(1.0)
    if is_instance_valid(joy_knob):
        joy_knob.position = center - Vector2(27, 27) + move_axis * 38.0

func _process(delta: float) -> void:
    world_time += delta
    if is_instance_valid(player) and is_instance_valid(camera):
        var target := player.global_position + Vector3(0, 2.5, 0)
        camera.global_position = camera.global_position.lerp(target + Vector3(0, 3.0, 7.2), 1.0 - exp(-5.0 * delta))
        camera.look_at(target + Vector3(0, 0, -2.0), Vector3.UP)

func _physics_process(delta: float) -> void:
    if not is_instance_valid(player):
        return
    var keyboard := Vector2(
        float(Input.is_key_pressed(KEY_D) or Input.is_key_pressed(KEY_RIGHT)) - float(Input.is_key_pressed(KEY_A) or Input.is_key_pressed(KEY_LEFT)),
        float(Input.is_key_pressed(KEY_S) or Input.is_key_pressed(KEY_DOWN)) - float(Input.is_key_pressed(KEY_W) or Input.is_key_pressed(KEY_UP))
    )
    var axis := (keyboard + move_axis).limit_length(1.0)
    var direction := Vector3(axis.x, 0, axis.y)
    direction = direction.rotated(Vector3.UP, camera.rotation.y)
    var speed := PLAYER_SPEED * (1.75 if dash_requested else 1.0)
    player.velocity.x = direction.x * speed
    player.velocity.z = direction.z * speed
    if player.is_on_floor():
        if jump_requested:
            player.velocity.y = JUMP_VELOCITY
    else:
        player.velocity.y -= 22.0 * delta
    player.move_and_slide()
    jump_requested = false
    dash_requested = false
    if player.global_position.y < -8.0:
        player.global_position = Vector3(0, 2, 3)
        player.velocity = Vector3.ZERO
