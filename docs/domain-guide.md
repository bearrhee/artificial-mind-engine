# Domain integration guide

Choose a domain when creating a mind. Read `TurnResult.domainOutput` for application-specific output alongside the reply. Keep the mind ID for subsequent turns.

| Domain | Application use |
| --- | --- |
| `game_npc` | Use the reply and animation cues in a game client. |
| `companion_chat` | Continue a conversation across sessions. |
| `counseling_coach` | Use the coaching output with your application’s own safety and escalation procedures. |
| `custom` | Define the output fields your application needs. |

## Runnable examples

```bash
npm run sandbox
# In a second terminal:
npm run example:game
npm run example:chat
npm run example:counseling
```

## Voice applications

In Mode B, the application calls `prepare`, calls its local or hosted language model, then calls `settle`. Send the reply to the text-to-speech service you choose. The model and speech credentials need not be sent to AME.

See the [adapter guide](llm-adapters.md) and the [API reference](API_MANUAL_EN.md) for requests, response fields and errors.

## Contact

- **Website**: [artificialmind.me](https://artificialmind.me)
- **Contact**: Shinyoung Rhee — [help@artificialmind.me](mailto:help@artificialmind.me)
