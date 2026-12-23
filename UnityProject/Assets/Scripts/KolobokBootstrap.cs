using UnityEngine;

namespace Kolobok
{
    /// <summary>
    /// Temporary first-scene bootstrap. The production character, world and controls
    /// will be split into dedicated prefabs and systems as the prototype grows.
    /// </summary>
    public sealed class KolobokBootstrap : MonoBehaviour
    {
        [SerializeField] private int treeCount = 42;
        [SerializeField] private float worldRadius = 42f;

        private Transform player;
        private Camera mainCamera;

        private void Start()
        {
            RenderSettings.ambientLight = new Color(0.58f, 0.62f, 0.56f);
            RenderSettings.fog = true;
            RenderSettings.fogColor = new Color(0.64f, 0.75f, 0.72f);
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogDensity = 0.008f;

            CreateGround();
            CreateLighting();
            CreatePlayer();
            CreateForest();
            CreateCamera();
        }

        private void CreateGround()
        {
            var ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
            ground.name = "Forest Ground";
            ground.transform.localScale = new Vector3(10f, 1f, 10f);
            ground.GetComponent<Renderer>().material = MakeMaterial(new Color(0.25f, 0.39f, 0.22f));
        }

        private void CreateLighting()
        {
            var lightObject = new GameObject("Warm Morning Sun");
            var sun = lightObject.AddComponent<Light>();
            sun.type = LightType.Directional;
            sun.color = new Color(1f, 0.86f, 0.68f);
            sun.intensity = 1.25f;
            lightObject.transform.rotation = Quaternion.Euler(48f, -32f, 0f);
        }

        private void CreatePlayer()
        {
            var body = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            body.name = "Kolobok";
            body.transform.position = new Vector3(0f, 0.85f, 0f);
            body.transform.localScale = Vector3.one * 1.45f;
            body.GetComponent<Renderer>().material = MakeMaterial(new Color(0.93f, 0.58f, 0.16f));
            player = body.transform;
        }

        private void CreateForest()
        {
            var trunkMaterial = MakeMaterial(new Color(0.28f, 0.17f, 0.10f));
            var leafMaterial = MakeMaterial(new Color(0.17f, 0.34f, 0.19f));
            var random = new System.Random(1847);

            for (int i = 0; i < treeCount; i++)
            {
                float angle = (float)random.NextDouble() * Mathf.PI * 2f;
                float distance = Mathf.Lerp(11f, worldRadius, (float)random.NextDouble());
                float x = Mathf.Cos(angle) * distance;
                float z = Mathf.Sin(angle) * distance;

                var trunk = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                trunk.name = "Tree Trunk";
                trunk.transform.position = new Vector3(x, 2f, z);
                trunk.transform.localScale = new Vector3(0.55f, 2f, 0.55f);
                trunk.GetComponent<Renderer>().material = trunkMaterial;

                var crown = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                crown.name = "Tree Crown";
                crown.transform.position = new Vector3(x, 4.7f, z);
                crown.transform.localScale = new Vector3(3.2f, 3.8f, 3.2f);
                crown.GetComponent<Renderer>().material = leafMaterial;
            }
        }

        private void CreateCamera()
        {
            var cameraObject = new GameObject("Third Person Camera");
            mainCamera = cameraObject.AddComponent<Camera>();
            cameraObject.tag = "MainCamera";
            cameraObject.transform.position = player.position + new Vector3(0f, 5.2f, -8f);
            cameraObject.transform.LookAt(player.position + Vector3.up * 0.5f);
            mainCamera.fieldOfView = 62f;
        }

        private void LateUpdate()
        {
            if (player == null || mainCamera == null) return;
            Vector3 desired = player.position + new Vector3(0f, 5.2f, -8f);
            mainCamera.transform.position = Vector3.Lerp(mainCamera.transform.position, desired, Time.deltaTime * 4f);
            mainCamera.transform.LookAt(player.position + Vector3.up * 0.35f);
        }

        private static Material MakeMaterial(Color color)
        {
            Shader shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null) shader = Shader.Find("Standard");
            var material = new Material(shader);
            material.color = color;
            return material;
        }
    }
}
