-- AlterTable
CREATE UNIQUE INDEX "individual_sessions_userId_kind_key" ON "individual_sessions"("userId", "kind");
