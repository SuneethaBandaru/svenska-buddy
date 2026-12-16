import { callGroq } from "@/lib/ai/groq";

const answer = (status: number, content = "") => ({
  ok: status === 200,
  status,
  text: async () => "limit reached",
  json: async () => ({ choices: [{ message: { content } }] }),
});

const mockFetch = (...answers: ReturnType<typeof answer>[]) => {
  const fetchMock = jest.fn();
  answers.forEach((a) => fetchMock.mockResolvedValueOnce(a));
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
};

beforeEach(() => jest.spyOn(console, "error").mockImplementation(() => {}));
afterEach(() => jest.restoreAllMocks());

describe("callGroq", () => {
  const messages = [{ role: "user" as const, content: "Hej" }];

  const usedModels = (fetchMock: jest.Mock) => fetchMock.mock.calls.map((call) => JSON.parse(call[1].body).model);

  it("uses the main model when it works", async () => {
    const fetchMock = mockFetch(answer(200, "Hej!"));
    await expect(callGroq(messages)).resolves.toBe("Hej!");
    expect(usedModels(fetchMock)).toEqual(["openai/gpt-oss-120b"]);
  });

  it("uses the backup model when the main model has reached its limit", async () => {
    const fetchMock = mockFetch(answer(429), answer(200, "Hej!"));
    await expect(callGroq(messages)).resolves.toBe("Hej!");
    expect(usedModels(fetchMock)).toEqual(["openai/gpt-oss-120b", "openai/gpt-oss-20b"]);
  });

  it("tries again when the backup model answers in a wrong format (real example from testing)", async () => {
    const fetchMock = mockFetch(answer(429), answer(400), answer(400), answer(200, "Hej!"));
    await expect(callGroq(messages)).resolves.toBe("Hej!");
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it("says that the AI is busy when both models have reached their limit", async () => {
    const fetchMock = mockFetch(answer(429), answer(429));
    await expect(callGroq(messages)).rejects.toThrow("busy");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
