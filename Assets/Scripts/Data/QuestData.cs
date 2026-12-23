using UnityEngine;
namespace Kolobok.Data
{
    [CreateAssetMenu(menuName="Kolobok/Quest", fileName="Quest_")]
    public class QuestData : ScriptableObject
    {
        public string id; public string title; [TextArea] public string description;
        public int targetCount=1; public int rewardXp=50; public Data.ItemData rewardItem;
    }
}
