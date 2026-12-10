export type HealthResponse<Healthy extends boolean> = {
  success: Healthy
  message: string
  data: {
    application: string
    status: Healthy extends true ? 'healthy' : 'unhealthy'
    database: Healthy extends true ? 'connected' : 'unavailable'
    api_version: 'v1'
  }
}
