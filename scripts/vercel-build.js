import { execSync } from "child_process"

function run(command: string) {
  try {
    execSync(command, { stdio: "inherit" })
  } catch {
    console.error(`Command failed: ${command}`)
    process.exit(1)
  }
}

run("npx prisma generate")

try {
  run("npx prisma migrate deploy")
} catch {
  console.warn("prisma migrate deploy failed, attempting to baseline existing database...")
  run("npx prisma migrate resolve --applied 20260821141400_init")
  run("npx prisma migrate deploy")
}
