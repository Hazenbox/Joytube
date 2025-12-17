#!/bin/bash

# KidsTube Development Server Management Script

case "$1" in
  "start")
    echo "Starting KidsTube development server..."
    nohup ./start-dev.sh > dev.log 2>&1 &
    echo "Server started in background. Check dev.log for output."
    echo "Access at: http://localhost:3000"
    ;;
  "stop")
    echo "Stopping KidsTube development server..."
    pkill -f "start-dev.sh"
    pkill -f "next-server"
    echo "Server stopped."
    ;;
  "restart")
    echo "Restarting KidsTube development server..."
    ./dev-commands.sh stop
    sleep 2
    ./dev-commands.sh start
    ;;
  "status")
    echo "Checking server status..."
    if lsof -i :3000 > /dev/null 2>&1; then
      echo "✅ Server is running on port 3000"
      ps aux | grep "start-dev.sh" | grep -v grep
    else
      echo "❌ Server is not running"
    fi
    ;;
  "logs")
    echo "Showing recent logs..."
    tail -f dev.log
    ;;
  *)
    echo "Usage: $0 {start|stop|restart|status|logs}"
    echo ""
    echo "Commands:"
    echo "  start   - Start the development server"
    echo "  stop    - Stop the development server"
    echo "  restart - Restart the development server"
    echo "  status  - Check server status"
    echo "  logs    - Show live logs"
    ;;
esac
