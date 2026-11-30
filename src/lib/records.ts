import { getRedis } from "@/lib/redis";
import type { JsonValue, RecordDto } from "@/lib/types";

const MAX_RECORDS_PER_WORKSPACE = 100;

function recordsHashKey(workspace: string) {
  return `workspace:${workspace}:records`;
}

function parseStoredRecord(value: string | RecordDto): RecordDto {
  return typeof value === "string" ? (JSON.parse(value) as RecordDto) : value;
}

export async function listRecords(workspace: string): Promise<RecordDto[]> {
  const values = await getRedis().hgetall<Record<string, string | RecordDto>>(recordsHashKey(workspace));
  return Object.values(values ?? {})
    .map(parseStoredRecord)
    .sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
}

export async function getRecord(workspace: string, id: string): Promise<RecordDto | null> {
  const value = await getRedis().hget<string | RecordDto>(recordsHashKey(workspace), id);
  return value === null ? null : parseStoredRecord(value);
}

const CREATE_RECORD_SCRIPT = `
if redis.call("HEXISTS", KEYS[1], ARGV[2]) == 1 then
  return -1
end
if redis.call("HLEN", KEYS[1]) >= tonumber(ARGV[1]) then
  return 0
end
redis.call("HSET", KEYS[1], ARGV[2], ARGV[3])
return 1
`;

export async function createRecord(record: RecordDto): Promise<"created" | "full" | "collision"> {
  const result = await getRedis().eval<[number, string, string], number>(
    CREATE_RECORD_SCRIPT,
    [recordsHashKey(record.workspace)],
    [MAX_RECORDS_PER_WORKSPACE, record.id, JSON.stringify(record)],
  );

  if (result === 1) return "created";
  if (result === 0) return "full";
  return "collision";
}

const UPDATE_RECORD_SCRIPT = `
local current = redis.call("HGET", KEYS[1], ARGV[1])
if not current then
  return false
end
local record = cjson.decode(current)
record.data = cjson.decode(ARGV[2])
record.updatedAt = ARGV[3]
local updated = cjson.encode(record)
redis.call("HSET", KEYS[1], ARGV[1], updated)
return updated
`;

export async function replaceRecordData(
  workspace: string,
  id: string,
  data: JsonValue,
): Promise<RecordDto | null> {
  const updated = await getRedis().eval<[string, string, string], string | RecordDto | null | false>(
    UPDATE_RECORD_SCRIPT,
    [recordsHashKey(workspace)],
    [id, JSON.stringify(data), new Date().toISOString()],
  );

  return updated ? parseStoredRecord(updated) : null;
}

export async function deleteRecord(workspace: string, id: string): Promise<boolean> {
  return (await getRedis().hdel(recordsHashKey(workspace), id)) === 1;
}
