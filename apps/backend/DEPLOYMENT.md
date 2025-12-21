# Fly.io Deployment Guide

This guide walks you through deploying the FuckDB backend to Fly.io.

## Prerequisites

1. **Fly.io CLI**: Install the Fly.io CLI
   ```bash
   curl -L https://fly.io/install.sh | sh
   ```

2. **Fly.io Account**: Sign up at [fly.io](https://fly.io) if you don't have an account

3. **Login to Fly.io**:
   ```bash
   fly auth login
   ```

## Initial Setup

1. **Navigate to the backend directory**:
   ```bash
   cd apps/backend
   ```

2. **Launch your app** (this will create the app on Fly.io):
   ```bash
   fly launch
   ```
   
   During the launch process, you'll be asked:
   - App name (or use the default `fuckdb-backend`)
   - Region (choose the closest to your users, e.g., `iad` for US East)
   - Whether to set up a Postgres database (optional, since we use Supabase)
   - Whether to set up a Redis instance (optional)

   **Note**: You can skip Postgres and Redis setup since we're using Supabase and MongoDB.

3. **Set Environment Variables**:
   
   **📖 See [FLY_ENV_SETUP.md](FLY_ENV_SETUP.md) for detailed environment variable setup guide.**
   
   After launching, you need to set all required environment variables. Fly.io secrets are automatically injected as environment variables that your backend reads via `os.getenv()`.
   
   Set them all at once (recommended):
   ```bash
   fly secrets set \
     SUPABASE_URL=https://your-project.supabase.co \
     SUPABASE_ANON_KEY=your-anon-key \
     SUPABASE_JWT_SECRET=your-jwt-secret \
     MONGODB_URI=your-mongodb-connection-string \
     ENVIRONMENT=production \
     DEBUG=false \
     FRONTEND_URL=https://your-frontend-domain.com \
     ALLOWED_ORIGINS=https://your-frontend-domain.com
   ```

   **Optional secrets** (if you use these features):
   ```bash
   fly secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   fly secrets set REDIS_URL=your-redis-url
   fly secrets set AWS_ACCESS_KEY_ID=your-aws-key
   fly secrets set AWS_SECRET_ACCESS_KEY=your-aws-secret
   fly secrets set AWS_S3_BUCKET=your-bucket-name
   ```
   
   **How it works**: When you run `fly secrets set`, Fly.io injects these as environment variables. Your backend's `core/config.py` uses `os.getenv()` to read them automatically - no code changes needed!

## Deployment

1. **Deploy the application**:
   ```bash
   fly deploy
   ```

2. **Check deployment status**:
   ```bash
   fly status
   ```

3. **View logs**:
   ```bash
   fly logs
   ```

## Post-Deployment

1. **Get your app URL**:
   ```bash
   fly info
   ```
   
   Your app will be available at: `https://fuckdb-backend.fly.dev`

2. **Test the health endpoint**:
   ```bash
   curl https://fuckdb-backend.fly.dev/health
   ```

3. **Update your frontend** to point to the new backend URL:
   ```env
   NEXT_PUBLIC_API_BASE_URL=https://fuckdb-backend.fly.dev
   ```

## Managing Your Deployment

### View Logs
```bash
fly logs
```

### SSH into the container
```bash
fly ssh console
```

### Scale your app
```bash
# Scale to 2 instances
fly scale count 2

# Scale memory
fly scale memory 1024

# Scale CPU
fly scale vm shared-cpu-2x
```

### Update environment variables
```bash
fly secrets set NEW_VAR=value
```

### View current secrets
```bash
fly secrets list
```

### Remove secrets
```bash
fly secrets unset VAR_NAME
```

### Restart the app
```bash
fly apps restart fuckdb-backend
```

## Monitoring

1. **View metrics**:
   ```bash
   fly metrics
   ```

2. **View app status**:
   ```bash
   fly status
   ```

3. **View recent releases**:
   ```bash
   fly releases
   ```

## Troubleshooting

### App won't start
- Check logs: `fly logs`
- Verify environment variables: `fly secrets list`
- Check health endpoint: `curl https://your-app.fly.dev/health`

### Connection issues
- Verify CORS settings in `ALLOWED_ORIGINS`
- Check that `FRONTEND_URL` matches your frontend domain

### Database connection issues
- Verify `MONGODB_URI` is set correctly
- Check MongoDB network access (whitelist Fly.io IPs if needed)
- Verify Supabase credentials are correct

## Configuration Files

- **Dockerfile**: Defines the container image
- **fly.toml**: Fly.io configuration (app name, regions, scaling, etc.)
- **.dockerignore**: Files to exclude from Docker build

## Customization

### Change app name
Edit `fly.toml` and change:
```toml
app = "your-new-app-name"
```

Then update:
```bash
fly apps rename your-new-app-name
```

### Change region
```bash
fly regions set iad sfo
```

### Enable persistent volumes (if needed)
```bash
fly volumes create data --size 10
```

## Cost Optimization

- The default configuration uses minimal resources (512MB RAM, 1 shared CPU)
- Auto-scaling is enabled (machines stop when idle)
- Consider upgrading if you need:
  - More consistent performance
  - Higher memory limits
  - Dedicated CPUs

## Security Best Practices

1. **Never commit secrets** to git
2. **Use Fly secrets** for all sensitive data
3. **Enable HTTPS** (automatic with Fly.io)
4. **Set DEBUG=false** in production
5. **Restrict ALLOWED_ORIGINS** to your frontend domain only

## Next Steps

1. Set up a custom domain (optional):
   ```bash
   fly certs add your-domain.com
   ```

2. Set up monitoring and alerts in Fly.io dashboard

3. Configure CI/CD to auto-deploy on git push (optional)

