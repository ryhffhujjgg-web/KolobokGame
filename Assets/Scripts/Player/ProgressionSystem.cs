using UnityEngine;
namespace Kolobok.Player
{
    public sealed class ProgressionSystem : MonoBehaviour
    {
        [SerializeField] private int maxLevel = 50;
        public int Level { get; private set; } = 1;
        public int Xp { get; private set; }
        public int Hp { get; private set; } = 100;
        public int Energy { get; private set; } = 100;
        public int MaxHp => 100 + (Level-1)*15;
        public int MaxEnergy => 100 + (Level-1)*10;
        private int XpForNext => 100 + Level*40;
        public void AddXp(int amount)
        {
            Xp += amount; Core.GameEvents.RaiseXpGained(amount);
            while (Level < maxLevel && Xp >= XpForNext)
            {
                Xp -= XpForNext; Level++;
                Hp = MaxHp; Energy = MaxEnergy;
                Core.GameEvents.RaiseLevelUp(Level);
            }
        }
        public void TakeDamage(int amount)
        {
            Hp = Mathf.Max(0, Hp - amount);
            Core.GameEvents.RaisePlayerDamaged(amount);
            if (Hp <= 0) Core.GameEvents.RaiseStateChanged(Core.GameState.GameOver);
        }
        public void Heal(int amount) { Hp = Mathf.Min(MaxHp, Hp+amount); Core.GameEvents.RaisePlayerHealed(amount); }
        public void SpendEnergy(int amount) => Energy = Mathf.Max(0, Energy-amount);
        public void RestoreEnergy(int amount) => Energy = Mathf.Min(MaxEnergy, Energy+amount);
        public SaveData ToSave(Vector3 pos, string scene) => new SaveData
        {
            level = Level, xp = Xp, hp = Hp, energy = Energy, position = pos, sceneName = scene
        };
        public void FromSave(SaveData d)
        {
            Level = d.level; Xp = d.xp; Hp = d.hp; Energy = d.energy;
        }
    }
}
