using UnityEngine;
namespace Kolobok.Player
{
    [RequireComponent(typeof(CharacterController))]
    public sealed class PlayerController : MonoBehaviour
    {
        [SerializeField] private float walkSpeed = 4f, runSpeed = 7f, rotationSpeed = 12f, gravity = -18f, jumpForce = 6.5f;
        [SerializeField] private Transform cameraTransform;
        private CharacterController cc; private Vector3 velocity; private Vector2 moveInput; private bool jumpRequested;
        public float CurrentSpeed { get; private set; } public bool IsGrounded => cc.isGrounded;
        private void Awake() => cc = GetComponent<CharacterController>();
        public void SetMoveInput(Vector2 i) => moveInput = Vector2.ClampMagnitude(i,1f);
        public void RequestJump() => jumpRequested = true;
        private void Update()
        {
            if (cameraTransform == null) return;
            Vector3 camF = cameraTransform.forward; camF.y=0; camF.Normalize();
            Vector3 camR = cameraTransform.right; camR.y=0; camR.Normalize();
            Vector3 dir = camF*moveInput.y + camR*moveInput.x;
            bool run = moveInput.magnitude > 0.6f;
            float speed = run ? runSpeed : walkSpeed;
            CurrentSpeed = dir.magnitude*speed;
            if (dir.sqrMagnitude > 0.001f)
            {
                Quaternion t = Quaternion.LookRotation(dir);
                transform.rotation = Quaternion.Slerp(transform.rotation, t, rotationSpeed*Time.deltaTime);
            }
            if (cc.isGrounded && velocity.y < 0) velocity.y = -2f;
            if (jumpRequested && cc.isGrounded) { velocity.y = jumpForce; jumpRequested = false; }
            velocity.y += gravity*Time.deltaTime;
            cc.Move((dir*speed + Vector3.up*velocity.y)*Time.deltaTime);
        }
    }
}
