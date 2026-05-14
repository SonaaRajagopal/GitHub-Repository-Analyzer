export class SessionManager {
  private sessions: Map<string, any> = new Map();

  createSession(repositoryUrl: string): string {
    const sessionId = this.generateSessionId();
    const session = {
      id: sessionId,
      repositoryUrl,
      createdAt: new Date(),
      lastAccessedAt: new Date(),
      isProcessed: false,
    };

    this.sessions.set(sessionId, session);
    return sessionId;
  }

  getSession(sessionId: string) {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastAccessedAt = new Date();
    }
    return session;
  }

  updateSession(sessionId: string, updates: any) {
    const session = this.sessions.get(sessionId);
    if (session) {
      Object.assign(session, updates, { lastAccessedAt: new Date() });
    }
    return session;
  }

  deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  cleanupExpiredSessions(maxAge: number = 24 * 60 * 60 * 1000): void {
    const now = new Date();
    for (const [sessionId, session] of this.sessions.entries()) {
      if (now.getTime() - session.lastAccessedAt.getTime() > maxAge) {
        this.sessions.delete(sessionId);
      }
    }
  }

  private generateSessionId(): string {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}

export const sessionManager = new SessionManager();

export const requireSession = (req: any, res: any, next: any) => {
  const sessionId =
    req.body.sessionId || req.params.sessionId || req.query.sessionId;

  if (!sessionId) {
    return res.status(400).json({
      status: "error",
      message: "Session ID is required",
    });
  }

  const session = sessionManager.getSession(sessionId);
  if (!session) {
    return res.status(404).json({
      status: "error",
      message: "Session not found or expired",
    });
  }

  req.session = session;
  next();
};
