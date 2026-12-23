using UnityEngine; using UnityEngine.AI;
namespace Kolobok.Enemies
{
    public enum EnemyState { Patrol, Chase, Attack, Hurt, Dead }
    public sealed class EnemyAI : MonoBehaviour
    {
        [SerializeField] private Data.EnemyData data;
        [SerializeField] private Transform[] patrolPoints;
        [SerializeField] private Transform player;
        private NavMeshAgent agent; private Animator anim;
        private EnemyState state; private int hp; private float attackCooldown;
        private int PatrolIndex;
        public void Init(Data.EnemyData d) { data=d; hp=d.maxHp; }
        private void Awake() { agent=GetComponent<NavMeshAgent>(); anim=GetComponent<Animator>(); }
        private void Start() { if (data != null) hp = data.maxHp; }
        private void Update()
        {
            if (state == EnemyState.Dead) return;
            attackCooldown -= Time.deltaTime;
            float dist = player ? Vector3.Distance(transform.position, player.position) : Mathf.Infinity;
            switch (state)
            {
                case EnemyState.Patrol:
                    if (dist < data.detectRange) { state = EnemyState.Chase; break; }
                    if (!agent.hasPath || agent.remainingDistance < 0.5f)
                    { PatrolIndex = (PatrolIndex+1)%patrolPoints.Length; agent.SetDestination(patrolPoints[PatrolIndex].position); }
                    break;
                case EnemyState.Chase:
                    if (dist > data.detectRange*1.5f) { state = EnemyState.Patrol; break; }
                    if (dist < data.attackRange) { state = EnemyState.Attack; break; }
                    agent.SetDestination(player.position);
                    break;
                case EnemyState.Attack:
                    if (dist > data.attackRange*1.2f) { state = EnemyState.Chase; break; }
                    transform.LookAt(player);
                    if (attackCooldown <= 0)
                    {
                        attackCooldown = data.attackCooldown;
                        var pc = player.GetComponent<Player.ProgressionSystem>();
                        pc?.TakeDamage(data.damage);
                        anim?.SetTrigger("Attack");
                    }
                    break;
            }
            anim?.SetFloat("Speed", agent.velocity.magnitude);
        }
        public void TakeDamage(int amount)
        {
            if (state == EnemyState.Dead) return;
            hp -= amount;
            if (hp <= 0) Die(); else { state = EnemyState.Hurt; anim?.SetTrigger("Hit"); Invoke(nameof(Recover), 0.3f); }
        }
        private void Recover() { if (state == EnemyState.Hurt) state = EnemyState.Chase; }
        private void Die()
        {
            state = EnemyState.Dead; agent.isStopped = true;
            anim?.SetTrigger("Die"); Destroy(gameObject, 3f);
            Core.GameEvents.RaiseXpGained(data.xpReward);
        }
    }
}
