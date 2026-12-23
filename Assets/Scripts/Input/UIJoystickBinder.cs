using UnityEngine;
using UnityEngine.UI;

namespace Kolobok.Input
{
    /// <summary>
    /// Привязывает on-screen джойстик и кнопки к MobileInput.
    /// Повесьте на Canvas с джойстиком и кнопками.
    /// </summary>
    public sealed class UIJoystickBinder : MonoBehaviour
    {
        [SerializeField] private MobileInput mobileInput;
        [SerializeField] private RectTransform joystickBackground;
        [SerializeField] private RectTransform joystickHandle;
        [SerializeField] private Button jumpButton;
        [SerializeField] private Button attackButton;
        [SerializeField] private Button abilityButton;
        [SerializeField] private Button interactButton;

        private Vector2 joystickOrigin;
        private bool dragging;

        private void Start()
        {
            if (jumpButton != null) jumpButton.onClick.AddListener(() => mobileInput?.OnJump());
            if (attackButton != null) attackButton.onClick.AddListener(() => mobileInput?.OnAttack());
        }

        private void Update()
        {
            if (joystickBackground == null || joystickHandle == null) return;

            // Обработка тачей для джойстика
            if (Input.touchCount > 0)
            {
                foreach (var touch in Input.touches)
                {
                    if (touch.phase == TouchPhase.Began)
                    {
                        if (RectTransformUtility.RectangleContainsScreenPoint(joystickBackground, touch.position))
                        {
                            dragging = true;
                            joystickOrigin = touch.position;
                        }
                    }
                    else if (touch.phase == TouchPhase.Moved && dragging)
                    {
                        Vector2 delta = touch.position - joystickOrigin;
                        float radius = joystickBackground.sizeDelta.x * 0.5f;
                        if (delta.magnitude > radius)
                            delta = delta.normalized * radius;
                        joystickHandle.anchoredPosition = delta;
                        mobileInput?.SetMoveInput(delta / radius);
                    }
                    else if (touch.phase == TouchPhase.Ended && dragging)
                    {
                        dragging = false;
                        joystickHandle.anchoredPosition = Vector2.zero;
                        mobileInput?.SetMoveInput(Vector2.zero);
                    }
                }
            }
        }
    }
}
