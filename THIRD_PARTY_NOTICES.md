# Third-party notices

## Mem0

- Project: Mem0, https://github.com/mem0ai/mem0
- License: Apache License 2.0, https://github.com/mem0ai/mem0/blob/main/LICENSE
- Copyright: Mem0 authors

Ported into this repository:

| Our file | Mem0 source | What was ported | Modifications |
|---|---|---|---|
| `worker/mem0-prompts.ts` | [`mem0/configs/prompts.py`](https://github.com/mem0ai/mem0/blob/main/mem0/configs/prompts.py) @ main | `USER_MEMORY_EXTRACTION_PROMPT`, `DEFAULT_UPDATE_MEMORY_PROMPT`, `get_update_memory_messages()` | Rewritten from Python f-strings to TypeScript; old memories and facts are rendered as JSON instead of Python reprs; a separate Capital Decision Desk addendum (memory kinds, building ids, citations and provenance, "never restate table values") is appended after the extraction prompt. |
| `worker/memory.ts` | [`mem0/memory/main.py`](https://github.com/mem0ai/mem0/blob/v1.0.0/mem0/memory/main.py) @ v1.0.0, `Memory._add_to_vector_store` | The add() flow: extract facts, search existing memories per fact (limit 5), map ids to temporary integers, one LLM call returning ADD / UPDATE / DELETE / NONE, then apply. | Runs on Cloudflare D1, Vectorize and Workers AI. UPDATE and DELETE supersede the old memory (status, `invalid_at`, `superseded_by`) instead of overwriting or deleting it. Every event is also written to `memory_event`, the equivalent of Mem0's history table. |

Licensed under the Apache License, Version 2.0 (the "License"); you may not use these files except in compliance with the License. You may obtain a copy of the License at http://www.apache.org/licenses/LICENSE-2.0. Unless required by applicable law or agreed to in writing, software distributed under the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the License for the specific language governing permissions and limitations under the License.
