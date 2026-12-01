// The conversation a session belongs to: its top-level ancestor (a subagent
// acts for its parent). `parentOf` answers for one session; the chain is
// followed at most `depth` steps.
export async function rootOf(sessionID: string, parentOf: (id: string) => Promise<string | undefined>, depth = 16) {
  let id = sessionID
  for (let step = 0; step < depth; step++) {
    const parent = await parentOf(id)
    if (!parent) return id
    id = parent
  }
  return id
}

// The sessions under a session: its subagents', theirs, and so on, at most
// `depth` levels down. `childrenOf` answers for one session.
export async function descendantsOf<T extends { id: string }>(
  sessionID: string,
  childrenOf: (id: string) => Promise<T[]>,
  depth = 16,
): Promise<T[]> {
  if (depth <= 0) return []
  const children = await childrenOf(sessionID)
  const below = await Promise.all(children.map((child) => descendantsOf(child.id, childrenOf, depth - 1)))
  return [...children, ...below.flat()]
}
