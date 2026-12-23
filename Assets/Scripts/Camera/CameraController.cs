using UnityEngine;
namespace Kolobok.Camera
{
    public sealed class CameraController : MonoBehaviour
    {
        [SerializeField] private Transform followTarget;
        [SerializeField] private float distance = 8f, height = 5f, sensitivity = 120f;
        [SerializeField] private LayerMask obstacleMask;
        private float yaw, pitch = 18f; private Vector3 vel;
        public void AddLookDelta(Vector2 d)
        {
            yaw += d.x*sensitivity*Time.deltaTime;
            pitch -= d.y*sensitivity*Time.deltaTime;
            pitch = Mathf.Clamp(pitch, -20f, 60f);
        }
        private void LateUpdate()
        {
            if (followTarget == null) return;
            Quaternion rot = Quaternion.Euler(pitch, yaw, 0f);
            Vector3 desired = followTarget.position + rot*new Vector3(0, height*0.6f, -distance);
            if (Physics.Linecast(followTarget.position+Vector3.up, desired, out RaycastHit hit, obstacleMask))
                desired = hit.point + hit.normal*0.3f;
            transform.position = Vector3.SmoothDamp(transform.position, desired, ref vel, 0.12f);
            transform.LookAt(followTarget.position + Vector3.up*1.2f);
        }
    }
}
