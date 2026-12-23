using UnityEngine;
#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.Animations;
#endif

namespace Kolobok.Player
{
    /// <summary>
    /// Вспомогательный скрипт для создания AnimatorController Колобка.
    /// Параметры: Speed (float), Grounded (bool), Jump/Attack/Hit/Die (trigger).
    /// Запустите: Kolobok/Setup Animator в меню Unity Editor.
    /// </summary>
    public static class CharacterAnimatorSetup
    {
#if UNITY_EDITOR
        [MenuItem("Kolobok/Setup Animator")]
        public static void CreateAnimatorController()
        {
            string path = "Assets/Animations/Kolobok.controller";
            System.IO.Directory.CreateDirectory("Assets/Animations");

            AnimatorController controller = AnimatorController.CreateAnimatorControllerAtPath(path);

            // Параметры
            controller.AddParameter("Speed", AnimatorControllerParameterType.Float);
            controller.AddParameter("Grounded", AnimatorControllerParameterType.Bool);
            controller.AddParameter("Jump", AnimatorControllerParameterType.Trigger);
            controller.AddParameter("Attack", AnimatorControllerParameterType.Trigger);
            controller.AddParameter("Hit", AnimatorControllerParameterType.Trigger);
            controller.AddParameter("Die", AnimatorControllerParameterType.Trigger);

            // Состояния
            AnimatorStateMachine sm = controller.layers[0].stateMachine;

            AnimatorState idle = sm.AddState("Idle");
            AnimatorState walk = sm.AddState("Walk");
            AnimatorState run = sm.AddState("Run");
            AnimatorState jump = sm.AddState("Jump");
            AnimatorState attack = sm.AddState("Attack");
            AnimatorState hit = sm.AddState("Hit");
            AnimatorState die = sm.AddState("Die");

            sm.defaultState = idle;

            // Idle -> Walk (Speed > 0.1)
            var t1 = idle.AddTransition(walk);
            t1.AddCondition(AnimatorConditionMode.Greater, 0.1f, "Speed");
            t1.hasExitTime = false;

            // Walk -> Idle (Speed < 0.1)
            var t2 = walk.AddTransition(idle);
            t2.AddCondition(AnimatorConditionMode.Less, 0.1f, "Speed");
            t2.hasExitTime = false;

            // Walk -> Run (Speed > 0.6)
            var t3 = walk.AddTransition(run);
            t3.AddCondition(AnimatorConditionMode.Greater, 0.6f, "Speed");
            t3.hasExitTime = false;

            // Run -> Walk (Speed < 0.6)
            var t4 = run.AddTransition(walk);
            t4.AddCondition(AnimatorConditionMode.Less, 0.6f, "Speed");
            t4.hasExitTime = false;

            // Any -> Jump
            var anyToJump = sm.AddAnyStateTransition(jump);
            anyToJump.AddCondition(AnimatorConditionMode.If, 0, "Jump");
            anyToJump.hasExitTime = false;
            anyToJump.duration = 0.1f;

            // Any -> Attack
            var anyToAttack = sm.AddAnyStateTransition(attack);
            anyToAttack.AddCondition(AnimatorConditionMode.If, 0, "Attack");
            anyToAttack.hasExitTime = false;
            anyToAttack.duration = 0.1f;

            // Any -> Hit
            var anyToHit = sm.AddAnyStateTransition(hit);
            anyToHit.AddCondition(AnimatorConditionMode.If, 0, "Hit");
            anyToHit.hasExitTime = false;
            anyToHit.duration = 0.1f;

            // Any -> Die
            var anyToDie = sm.AddAnyStateTransition(die);
            anyToDie.AddCondition(AnimatorConditionMode.If, 0, "Die");
            anyToDie.hasExitTime = false;

            // Возврат из Jump/Attack/Hit в Idle
            foreach (var st in new[] { jump, attack, hit })
            {
                var back = st.AddTransition(idle);
                back.hasExitTime = true;
                back.exitTime = 0.9f;
                back.duration = 0.15f;
            }

            AssetDatabase.SaveAssets();
            Debug.Log("Animator Controller created at " + path);
        }
#endif
    }
}
