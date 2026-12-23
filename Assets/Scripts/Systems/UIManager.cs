using UnityEngine; using UnityEngine.UI; using TMPro;
namespace Kolobok.Systems
{
    public sealed class UIManager : MonoBehaviour
    {
        [SerializeField] private TextMeshProUGUI hpText, xpText, levelText;
        [SerializeField] private Slider hpBar, energyBar;
        [SerializeField] private GameObject pausePanel, inventoryPanel, mainMenuPanel;
        private Player.ProgressionSystem prog;
        private void Start()
        {
            prog = FindObjectOfType<Player.ProgressionSystem>();
            Core.GameEvents.PlayerDamaged += _ => Refresh();
            Core.GameEvents.PlayerHealed += _ => Refresh();
            Core.GameEvents.XpGained += _ => Refresh();
            Core.GameEvents.LevelUp += l => { if (levelText) levelText.text = $"Lv {l}"; };
            Refresh();
        }
        private void Refresh()
        {
            if (prog == null) return;
            if (hpText) hpText.text = $"{prog.Hp}/{prog.MaxHp}";
            if (hpBar) hpBar.value = (float)prog.Hp/prog.MaxHp;
            if (energyBar) energyBar.value = (float)prog.Energy/prog.MaxEnergy;
            if (xpText) xpText.text = $"XP {prog.Xp}";
        }
        public void TogglePause() { bool p = pausePanel.activeSelf; pausePanel.SetActive(!p); Time.timeScale = p ? 1 : 0; }
        public void ToggleInventory() { if (inventoryPanel) inventoryPanel.SetActive(!inventoryPanel.activeSelf); }
        public void ShowMainMenu() { if (mainMenuPanel) mainMenuPanel.SetActive(true); }
    }
}
