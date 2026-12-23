using UnityEngine;
namespace Kolobok.Enemies
{
    public sealed class BossController : EnemyAI
    {
        [SerializeField] private int phase2Threshold = 60; // % HP
        [SerializeField] private int phase3Threshold = 30;
        private int currentPhase = 1;
        public int CurrentPhase => currentPhase;
        private new void Update()
        {
            base.Update();
            float pct = (float)hp / Mathf.Max(1, data.maxHp) * 100f;
            int newPhase = pct > phase2Threshold ? 1 : (pct > phase3Threshold ? 2 : 3);
            if (newPhase != currentPhase) { currentPhase = newPhase; OnPhaseChanged(currentPhase); }
        }
        private void OnPhaseChanged(int phase)
        {
            // ускорение, новые атаки, VFX — переопределить в наследнике
            Debug.Log($"Boss phase {phase}");
        }
    }
}
