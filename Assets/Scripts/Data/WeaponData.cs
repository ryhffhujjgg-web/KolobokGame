using UnityEngine;
namespace Kolobok.Data
{
    [CreateAssetMenu(menuName="Kolobok/Weapon", fileName="Weapon_")]
    public class WeaponData : ScriptableObject
    {
        public string displayName; public int damage=10; public float range=2f; public float cooldown=0.4f;
        public AnimationClip attackClip; public GameObject hitVfxPrefab;
    }
}
