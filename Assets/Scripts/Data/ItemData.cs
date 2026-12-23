using UnityEngine;
namespace Kolobok.Data
{
    [CreateAssetMenu(menuName="Kolobok/Item", fileName="Item_")]
    public class ItemData : ScriptableObject
    {
        public string id; public string displayName; [TextArea] public string description;
        public Sprite icon; public int value=1;
    }
}
