using UnityEngine;
namespace Kolobok.Player
{
    public sealed class PlayerAnimation : MonoBehaviour
    {
        [SerializeField] private Animator animator; [SerializeField] private PlayerController controller;
        private static readonly int Speed = Animator.StringToHash("Speed");
        private static readonly int Grounded = Animator.StringToHash("Grounded");
        private static readonly int Jump = Animator.StringToHash("Jump");
        private static readonly int Attack = Animator.StringToHash("Attack");
        private static readonly int Hit = Animator.StringToHash("Hit");
        private static readonly int Die = Animator.StringToHash("Die");
        private void Update()
        {
            if (animator == null || controller == null) return;
            animator.SetFloat(Speed, controller.CurrentSpeed);
            animator.SetBool(Grounded, controller.IsGrounded);
        }
        public void TriggerJump() => animator?.SetTrigger(Jump);
        public void TriggerAttack() => animator?.SetTrigger(Attack);
        public void TriggerHit() => animator?.SetTrigger(Hit);
        public void TriggerDie() => animator?.SetTrigger(Die);
        public void SetEmotion(string name) => animator?.SetTrigger(name);
    }
}
