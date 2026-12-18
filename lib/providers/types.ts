export interface LLMProvider {
  /** Display name for trace logs and UI. */
  name: string;
  /** Underlying model id (or "mock" when no key is configured). */
  model: string;
  /** True when this provider is using mocked output because no key is set. */
  isMock: boolean;
  /**
   * Run a single JSON-only completion. Implementations must:
   *  - send `system` + `user`
   *  - request JSON output
   *  - return the parsed JSON value (object or array)
   */
  generateJSON<T = unknown>(opts: {
    system: string;
    user: string;
    /**
     * Optional hint for mock providers about what shape to fabricate.
     * Real providers can ignore this.
     */
    mockHint?: "copy" | "imagePrompts" | "voiceScripts" | "refine";
    /** Mock providers may use this to produce relevant fake data. */
    mockContext?: unknown;
  }): Promise<T>;
}
