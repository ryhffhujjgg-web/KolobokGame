#if UNITY_EDITOR
using UnityEngine;
using UnityEditor;

namespace Kolobok.Editor
{
    /// <summary>
    /// Один клик для настройки Колобка: аниматор + персонаж + привязка.
    /// Меню: Kolobok/Full Setup
    /// </summary>
    public static class KolobokSetupEditor
    {
        [MenuItem("Kolobok/Full Setup")]
        public static void FullSetup()
        {
            // 1. Создаём Animator Controller
            Player.CharacterAnimatorSetup.CreateAnimatorController();

            // 2. Создаём персонажа
            GameObject kolobok = Player.KolobokBuilder.Build();

            // 3. Назначаем Animator Controller
            var anim = kolobok.GetComponent<Player.PlayerAnimation>();
            var animator = kolobok.GetComponentInChildren<Animator>();
            if (animator == null)
            {
                animator = kolobok.AddComponent<Animator>();
            }
            var controller = AssetDatabase.LoadAssetAtPath<RuntimeAnimatorController>("Assets/Animations/Kolobok.controller");
            animator.runtimeAnimatorController = controller;
            if (anim != null)
            {
                // PlayerAnimation ищет Animator на том же объекте — назначим через SerializedObject
                var so = new SerializedObject(anim);
                var prop = so.FindProperty("animator");
                if (prop != null)
                {
                    prop.objectReferenceValue = animator;
                    so.ApplyModifiedProperties();
                }
            }

            // Выделяем созданный объект
            Selection.activeGameObject = kolobok;
            EditorGUIUtility.PingObject(kolobok);

            Debug.Log("Kolobok setup complete! Now import Mixamo animations and assign them to states.");
        }

        [MenuItem("Kolobok/Build Character Only")]
        public static void BuildCharacterOnly()
        {
            GameObject kolobok = Player.KolobokBuilder.Build();
            Selection.activeGameObject = kolobok;
            EditorGUIUtility.PingObject(kolobok);
            Debug.Log("Kolobok character built.");
        }
    }
}
#endif
