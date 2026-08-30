from __future__ import annotations

from dataclasses import dataclass
from typing import Protocol

from emotion_parser import EmotionParser, EmotionResult


class SupportsResponseParser(Protocol):
    def parse_response(self, text: str) -> EmotionResult: ...


@dataclass(slots=True)
class BridgeMetadata:
    provider: str
    format_hint: str


class BaseLLMBridge:
    metadata = BridgeMetadata(provider="base", format_hint="plain text")

    def __init__(self, parser: EmotionParser | None = None) -> None:
        self.parser = parser or EmotionParser()

    def preprocess(self, text: str) -> str:
        return text.strip()

    def parse_response(self, text: str) -> EmotionResult:
        return self.parser.parse(self.preprocess(text))


class OpenAIBridge(BaseLLMBridge):
    metadata = BridgeMetadata(
        provider="openai",
        format_hint="assistant responses from ChatGPT or JSON snippets embedded in prose",
    )

    def preprocess(self, text: str) -> str:
        cleaned = text.replace('"emotion":', 'emotion ').replace('"mood":', 'mood ')
        return cleaned.replace("\n", " ").strip()


class GeminiBridge(BaseLLMBridge):
    metadata = BridgeMetadata(
        provider="gemini",
        format_hint="Gemini conversational text with expressive adjectives",
    )

    def preprocess(self, text: str) -> str:
        return text.replace("**", " ").replace("\n", " ").strip()


class ClaudeBridge(BaseLLMBridge):
    metadata = BridgeMetadata(
        provider="claude",
        format_hint="Anthropic Claude responses with nuanced emotional qualifiers",
    )

    def preprocess(self, text: str) -> str:
        cleaned = text.replace("<thinking>", "thinking ").replace("</thinking>", " ")
        return cleaned.replace("\n", " ").strip()


BRIDGES: dict[str, type[BaseLLMBridge]] = {
    "openai": OpenAIBridge,
    "chatgpt": OpenAIBridge,
    "gemini": GeminiBridge,
    "claude": ClaudeBridge,
    "anthropic": ClaudeBridge,
}


def bridge_for_provider(provider: str) -> BaseLLMBridge:
    bridge_cls = BRIDGES.get(provider.lower(), BaseLLMBridge)
    return bridge_cls()
