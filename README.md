# @katonic/n8n-nodes-katonic

This is an n8n community node. It lets you use [Katonic](https://www.katonic.ai) agents and models in your n8n workflows.

Katonic is an enterprise AI agent platform that each customer runs at its own address, on its own infrastructure. n8n owns the workflow. Katonic owns the agent: its model, tools, knowledge and guardrails all run on your Katonic platform. This node is the bridge between the two.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

[Installation](#installation)
[Operations](#operations)
[Credentials](#credentials)
[Compatibility](#compatibility)
[Usage](#usage)
[Resources](#resources)
[Version history](#version-history)

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `@katonic/n8n-nodes-katonic`.

## Operations

| Resource        | Operation    | What it does                                                                                                                                                                                                               | Katonic call                       |
| --------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Agent           | Send Message | Sends a message to a published Katonic agent and returns its answer. Outputs `text` (the answer), `session_id` (pass it back to continue the conversation) and `raw` (the full response)                                   | `POST /public/v1/chat`             |
| Chat Completion | Create       | Sends a prompt, or a list of messages with roles, straight to a model through the OpenAI-compatible endpoint. Returns the answer text, finish reason, model, ID and token usage, or the raw response with **Simplify** off | `POST /public/v1/chat/completions` |
| Model           | Get Many     | Lists the models the API key may use, one item per model                                                                                                                                                                   | `GET /public/v1/models`            |

The node can also be used as a tool by an n8n AI Agent.

Katonic runs each agent turn through the same governed path as its own chat, so model access rules, guardrails and usage records apply as they do inside Katonic.

## Credentials

Create a **Katonic API** credential with:

| Field    | Meaning                                                                              |
| -------- | ------------------------------------------------------------------------------------ |
| Base URL | Address of your Katonic platform, for example `https://katonic.example.com`. No path |
| API Key  | A Katonic API key. Stored encrypted by n8n                                           |

Before you start you need:

| You need                                                | Where to get it                                |
| ------------------------------------------------------- | ---------------------------------------------- |
| A Katonic platform                                      | Your organisation's Katonic address            |
| A Katonic API key with the **Chat** scope               | Katonic Developer Hub, API keys                |
| A published agent on Katonic (for Agent > Send Message) | Katonic Studio                                 |
| The agent's ID                                          | The agent's page in Katonic Studio             |
| Network path from n8n to Katonic                        | n8n must reach your Katonic address over HTTPS |

The agent must be one the key's owner is allowed to use.

The credential test calls `GET /public/v1/models` with the key. A green test means the address is reachable and the key is valid.

## Compatibility

Built with `@n8n/node-cli` 1.5.5 and tested on n8n 2.50.9. It needs n8n 2.46.1 or later.

## Usage

### Hold a conversation with an agent

1. Add the **Katonic** node, choose **Agent > Send Message**.
2. Fill in **Agent ID** and **Message**.
3. To continue the same conversation in a later step, set **Session ID** to `{{ $json.session_id }}` from the previous Katonic node. Leave it empty to start fresh.
4. Raise **Timeout** for agents that call slow tools. The default is 120 seconds.

### What it does not do yet

- **Text only.** Files and images are not passed to Katonic.
- **No streaming.** The answer arrives whole when the agent has finished.
- **One identity.** Every workflow reaches Katonic as the owner of the API key. Katonic's per-user access rules and audit see that one identity.

### When something goes wrong

| What the node shows              | What it means                                                       |
| -------------------------------- | ------------------------------------------------------------------- |
| `Katonic refused the call (401)` | The key is wrong, revoked or expired                                |
| `Katonic refused the call (403)` | The key lacks the Chat scope, or its owner may not use this agent   |
| `Katonic refused the call (404)` | The agent ID is wrong, or the agent is not published                |
| `Katonic refused the call (429)` | A usage budget on Katonic has been reached                          |
| `The connection was aborted`     | The agent took longer than **Timeout**; raise it or check the agent |
| A connection message             | n8n has no network path to the Katonic address                      |

### Example workflow

Manual Trigger → Katonic (Agent > Send Message, Message `Hello`) → Katonic (Agent > Send Message, Message `What did I just say?`, Session ID `{{ $json.session_id }}`). The second answer refers to the first message, because both turns share one Katonic session.

## Resources

- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)
- [Katonic](https://www.katonic.ai)
- [Katonic documentation](https://docs.katonic.ai)

## Version history

### 0.1.0

First release: Agent > Send Message, Chat Completion > Create, Model > Get Many, and the Katonic API credential.
