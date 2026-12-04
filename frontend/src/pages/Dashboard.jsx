import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  AlertTriangle,
  Eye,
  ScanFace,
  UserPlus,
  Video,
  Activity,
  ArrowUpRight,
  Clock,
} from 'lucide-react';
import StatCard from '@/components/StatCard.jsx';
import CriminalCard from '@/components/CriminalCard.jsx';
import { getCriminals, getDashboardStats } from '@/services/criminalService.js';
import { useAuth } from '@/context/AuthContext.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';

const Dashboard = () => {
  const [criminals, setCriminals] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { userInfo } = useAuth();

  useEffect(() => {
    if (!userInfo) {
      setLoading(false);
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [criminalList, dashboardStats] = await Promise.all([
          getCriminals(),
          getDashboardStats(),
        ]);
        setCriminals(criminalList);
        setStats(dashboardStats);
        setError('');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard intelligence.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [userInfo]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }

  const total = stats?.totalCriminals ?? criminals.length;
  const highRisk = stats?.highRiskCount ?? criminals.filter((c) => c.riskLevel === 'High').length;
  const enrolled = stats?.biometricEnrolledCount ?? 0;
  const totalDetections = stats?.totalDetections ?? 0;
  const recentDetections = stats?.recentDetections ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Intelligence Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Real-time suspect registry metrics, biometric coverage, and detection activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link to="/surveillance">
              <Video className="h-4 w-4" />
              Live Surveillance
            </Link>
          </Button>
          <Button asChild>
            <Link to="/register-criminal">
              <UserPlus className="h-4 w-4" />
              Register Subject
            </Link>
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Registered Subjects"
          value={total}
          subtitle={`${stats?.wantedCount ?? 0} Wanted · ${stats?.atLargeCount ?? 0} At Large`}
          icon={<Users className="h-4 w-4" />}
          iconClassName="bg-blue-500/15 text-blue-500"
        />
        <StatCard
          title="High-Risk Threats"
          value={highRisk}
          subtitle={`${stats?.mediumRiskCount ?? 0} Medium · ${stats?.lowRiskCount ?? 0} Low`}
          icon={<AlertTriangle className="h-4 w-4" />}
          iconClassName="bg-destructive/15 text-destructive"
        />
        <StatCard
          title="Biometric Profiles"
          value={enrolled}
          subtitle="Subjects with 128-D face descriptors"
          icon={<ScanFace className="h-4 w-4" />}
          iconClassName="bg-emerald-500/15 text-emerald-500"
        />
        <StatCard
          title="Logged Detections"
          value={totalDetections}
          subtitle="Verified facial recognition alerts"
          icon={<Eye className="h-4 w-4" />}
          iconClassName="bg-amber-500/15 text-amber-500"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recently Registered Subjects</CardTitle>
              <CardDescription>Latest criminal dossiers added to the registry.</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link to="/criminals">
                View All
                <ArrowUpRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            {criminals.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {criminals.slice(0, 6).map((criminal) => (
                  <CriminalCard key={criminal.id ?? criminal._id} criminal={criminal} />
                ))}
              </div>
            ) : (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No criminal records found in the database.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              Recent Detection Alerts
            </CardTitle>
            <CardDescription>Live matches from image scans &amp; surveillance.</CardDescription>
          </CardHeader>
          <CardContent>
            {recentDetections.length > 0 ? (
              <div className="space-y-3">
                {recentDetections.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-medium">
                        {log.criminalId ? (
                          <Link to={`/profile/${log.criminalId}`} className="hover:text-primary hover:underline">
                            {log.criminalName}
                          </Link>
                        ) : (
                          log.criminalName
                        )}
                      </p>
                      <p className="text-xs text-muted-foreground">{log.location}</p>
                      <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{new Date(log.detectedAt).toLocaleString()}</span>
                      </div>
                    </div>
                    {log.confidence != null && (
                      <Badge variant="default" className="shrink-0">
                        {Math.round(log.confidence)}%
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <Eye className="mb-3 h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm font-medium">No detections recorded yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Run Image Recognition or Live Surveillance to log alerts.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
