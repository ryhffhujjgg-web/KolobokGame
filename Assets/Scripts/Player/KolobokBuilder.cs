using UnityEngine;
#if UNITY_URP
using UnityEngine.Rendering.Universal;
#endif

namespace Kolobok.Player
{
    /// <summary>
    /// Процедурно создаёт модель Колобка (сфера + лицо) и назначает материалы.
    /// Запустите в Editor через меню Kolobok/Build Character.
    /// </summary>
    public static class KolobokBuilder
    {
        public static GameObject Build()
        {
            GameObject root = new GameObject("Kolobok");
            // Тело
            GameObject body = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            body.name = "Body";
            body.transform.SetParent(root.transform, false);
            body.transform.localScale = Vector3.one * 1.45f;
            // Убираем коллайдер сферы — используем CharacterController
            Object.DestroyImmediate(body.GetComponent<SphereCollider>());

            // Лицо — дочерние квады
            GameObject face = new GameObject("Face");
            face.transform.SetParent(body.transform, false);
            face.transform.localPosition = new Vector3(0f, 0f, 0.45f);
            face.transform.localScale = Vector3.one * 0.6f;

            // Глаза
            GameObject leftEye = CreateQuad("LeftEye", face.transform, new Vector3(-0.15f, 0.1f, 0f), new Vector3(0.12f, 0.12f, 1f));
            GameObject rightEye = CreateQuad("RightEye", face.transform, new Vector3(0.15f, 0.1f, 0f), new Vector3(0.12f, 0.12f, 1f));
            GameObject mouth = CreateQuad("Mouth", face.transform, new Vector3(0f, -0.1f, 0f), new Vector3(0.2f, 0.08f, 1f));

            // Материалы
            Material goldMat = CreateGoldMaterial();
            body.GetComponent<Renderer>().material = goldMat;

            Material eyeMat = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            eyeMat.color = Color.black;
            leftEye.GetComponent<Renderer>().material = eyeMat;
            rightEye.GetComponent<Renderer>().material = eyeMat;

            Material mouthMat = new Material(Shader.Find("Universal Render Pipeline/Lit"));
            mouthMat.color = new Color(0.8f, 0.2f, 0.2f);
            mouth.GetComponent<Renderer>().material = mouthMat;

            // Компоненты
            var cc = root.AddComponent<CharacterController>();
            cc.center = new Vector3(0f, 0.7f, 0f);
            cc.height = 1.4f;
            cc.radius = 0.7f;

            root.AddComponent<PlayerController>();
            root.AddComponent<PlayerAnimation>();
            root.AddComponent<CombatSystem>();
            root.AddComponent<ProgressionSystem>();

            // AttackOrigin
            GameObject attackOrigin = new GameObject("AttackOrigin");
            attackOrigin.transform.SetParent(root.transform, false);
            attackOrigin.transform.localPosition = new Vector3(0f, 0.7f, 0.8f);

            return root;
        }

        private static GameObject CreateQuad(string name, Transform parent, Vector3 localPos, Vector3 localScale)
        {
            GameObject q = GameObject.CreatePrimitive(PrimitiveType.Quad);
            q.name = name;
            q.transform.SetParent(parent, false);
            q.transform.localPosition = localPos;
            q.transform.localScale = localScale;
            Object.DestroyImmediate(q.GetComponent<Collider>());
            return q;
        }

        private static Material CreateGoldMaterial()
        {
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null) shader = Shader.Find("Standard");
            Material mat = new Material(shader);
            mat.color = new Color(1f, 0.84f, 0f); // gold
            mat.SetFloat("_Smoothness", 0.6f);
            mat.EnableKeyword("_EMISSION");
            mat.SetColor("_EmissionColor", new Color(0.3f, 0.25f, 0.05f));
            return mat;
        }
    }
}
