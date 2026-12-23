using UnityEngine; using UnityEngine.InputSystem;
namespace Kolobok.Input
{
    public sealed class MobileInput : MonoBehaviour
    {
        [SerializeField] private Player.PlayerController player;
        [SerializeField] private Camera.CameraController cameraController;
        [SerializeField] private RectTransform joystickArea;
        [SerializeField] private float joystickRadius = 80f;
        private Vector2 joyOrigin; private bool joyActive;
        private void Update()
        {
            if (Touchscreen.current == null) { joyActive=false; player?.SetMoveInput(Vector2.zero); return; }
            bool anyTouch=false;
            foreach (var t in Touchscreen.current.touches)
            {
                if (!t.press.isPressed) continue; anyTouch=true;
                Vector2 pos = t.position.ReadValue();
                if (pos.x < Screen.width*0.5f)
                {
                    if (!joyActive) { joyOrigin=pos; joyActive=true; }
                    Vector2 delta = pos-joyOrigin;
                    if (delta.magnitude > joystickRadius) delta = delta.normalized*joystickRadius;
                    player?.SetMoveInput(delta/joystickRadius);
                }
                else if (t.phase.ReadValue() == UnityEngine.InputSystem.TouchPhase.Moved)
                {
                    cameraController?.AddLookDelta(t.delta.ReadValue()*0.15f);
                }
            }
            if (!anyTouch) { joyActive=false; player?.SetMoveInput(Vector2.zero); }
        }
        public void OnJump() => player?.RequestJump();
        public void OnAttack() => FindObjectOfType<Player.CombatSystem>()?.TryAttack();
    }
}
