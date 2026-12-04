import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, Search, LayoutGrid, List, ArrowUpRight, UserPlus } from 'lucide-react';
import CriminalCard, { getRiskBadgeVariant, getStatusBadgeVariant } from '@/components/CriminalCard.jsx';
import { getCriminals } from '@/services/criminalService.js';
import { useAuth } from '@/context/AuthContext.jsx';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const AllCriminals = () => {
  const [criminals, setCriminals] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [riskFilter, setRiskFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { userInfo } = useAuth();

  useEffect(() => {
    if (!userInfo) {
      setLoading(false);
      return;
    }

    const fetchAndFilterCriminals = async () => {
      try {
        setLoading(true);
        const data = await getCriminals(searchTerm, statusFilter, riskFilter);
        setCriminals(data);
        setError('');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch criminal records.');
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(fetchAndFilterCriminals, 250);
    return () => clearTimeout(timer);
  }, [searchTerm, statusFilter, riskFilter, userInfo]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
            <Users className="h-6 w-6 text-primary" />
            Criminal Directory
          </h1>
          <p className="text-sm text-muted-foreground">
            Search and filter registered suspects in the central intelligence registry.
          </p>
        </div>

        <Button asChild>
          <Link to="/register-criminal">
            <UserPlus className="h-4 w-4" />
            Add Subject
          </Link>
        </Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name, crime, nationality, mark..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[175px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Statuses</SelectItem>
                <SelectItem value="Wanted">Wanted</SelectItem>
                <SelectItem value="At Large">At Large</SelectItem>
                <SelectItem value="Under Investigation">Under Investigation</SelectItem>
                <SelectItem value="Captured">Captured</SelectItem>
              </SelectContent>
            </Select>

            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue placeholder="Filter by risk" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Risk Levels</SelectItem>
                <SelectItem value="High">High Risk</SelectItem>
                <SelectItem value="Medium">Medium Risk</SelectItem>
                <SelectItem value="Low">Low Risk</SelectItem>
              </SelectContent>
            </Select>

            <div className="inline-flex rounded-md border p-0.5">
              <Button
                type="button"
                variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-8 px-2.5"
                onClick={() => setViewMode('grid')}
                title="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant={viewMode === 'table' ? 'secondary' : 'ghost'}
                size="sm"
                className="h-8 px-2.5"
                onClick={() => setViewMode('table')}
                title="Table view"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[...Array(8)].map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : criminals.length === 0 ? (
        <Card className="py-16 text-center">
          <Users className="mx-auto mb-3 h-10 w-10 text-muted-foreground/50" />
          <h2 className="text-lg font-semibold">No Criminals Found</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {searchTerm
              ? `No records matched "${searchTerm}".`
              : 'There are no matching criminal records in the database.'}
          </p>
        </Card>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {criminals.map((criminal) => (
            <CriminalCard key={criminal.id ?? criminal._id} criminal={criminal} />
          ))}
        </div>
      ) : (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Subject</TableHead>
                <TableHead>Nationality</TableHead>
                <TableHead>Offenses</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Risk</TableHead>
                <TableHead className="text-right">Dossier</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {criminals.map((c) => {
                const cid = c.id ?? c._id;
                return (
                  <TableRow key={cid}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <img
                          src={c.images?.[0] || 'https://placehold.co/100x100/18181b/e4e4e7?text=NA'}
                          alt={c.name}
                          className="h-10 w-10 rounded-md object-cover border"
                        />
                        <div>
                          <p className="font-medium">{c.name}</p>
                          <p className="text-xs text-muted-foreground">{c.gender}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{c.nationality}</TableCell>
                    <TableCell className="max-w-xs truncate text-muted-foreground">{c.crimesDone}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(c.status)}>{c.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getRiskBadgeVariant(c.riskLevel)}>{c.riskLevel}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm">
                        <Link to={`/profile/${cid}`}>
                          Open
                          <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
};

export default AllCriminals;
