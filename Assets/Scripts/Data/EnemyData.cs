using UnityEngine;
namespace Kolobok.Data
{
    [CreateAssetMenu(menuName="Kolobok/Enemy", fileName="Enemy_")]
    public class EnemyData : ScriptableObject
    {
        public string displayName; public int maxHp=30; public int damage=5; public float moveSpeed=3f;
        public float detectRange=12f; public float attackRange=1.5f; public float attackCooldown=1.2f;
        public int xpReward=10; public GameObject prefab;
    }
}
