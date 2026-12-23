using UnityEngine;
namespace Kolobok.Player
{
    public sealed class CombatSystem : MonoBehaviour
    {
        [SerializeField] private Kolobok.Data.WeaponData currentWeapon;
        [SerializeField] private Transform attackOrigin;
        [SerializeField] private LayerMask enemyMask;
        private float cooldownTimer;
        public int Damage => currentWeapon != null ? currentWeapon.damage : 5;
        private void Update() { if (cooldownTimer > 0) cooldownTimer -= Time.deltaTime; }
        public bool TryAttack()
        {
            if (cooldownTimer > 0 || currentWeapon == null) return false;
            cooldownTimer = currentWeapon.cooldown;
            Collider[] hits = Physics.OverlapSphere(attackOrigin.position, currentWeapon.range, enemyMask);
            foreach (var h in hits)
            {
                var enemy = h.GetComponentInParent<Enemies.EnemyAI>();
                enemy?.TakeDamage(Damage);
                if (currentWeapon.hitVfxPrefab != null)
                    Instantiate(currentWeapon.hitVfxPrefab, h.transform.position, Quaternion.identity);
            }
            return true;
        }
        public void SetWeapon(Kolobok.Data.WeaponData w) => currentWeapon = w;
        private void OnDrawGizmosSelected()
        {
            if (attackOrigin == null) return;
            Gizmos.color = Color.red;
            Gizmos.DrawWireSphere(attackOrigin.position, currentWeapon != null ? currentWeapon.range : 1f);
        }
    }
}
