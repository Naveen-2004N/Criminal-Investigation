import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  User,
  Calendar,
  FileText,
  Users,
  Flag,
  Heart,
  Tag,
  AlertTriangle,
  Trash2,
  ArrowLeft,
  Pencil,
  Loader2,
  ScanFace,
} from 'lucide-react';
import { useCriminals } from '@/context/CriminalContext.jsx';
import { getRiskBadgeVariant, getStatusBadgeVariant } from '@/components/CriminalCard.jsx';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

const CriminalProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { deleteCriminal, updateCriminal, fetchCriminalById } = useCriminals();

  const [criminal, setCriminal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editForm, setEditForm] = useState({
    status: '',
    riskLevel: '',
    crimesDone: '',
    identificationMark: '',
  });

  useEffect(() => {
    const fetchCriminal = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const data = await fetchCriminalById(id);
        if (data) {
          setCriminal(data);
          setEditForm({
            status: data.status || 'Under Investigation',
            riskLevel: data.riskLevel || 'Medium',
            crimesDone: data.crimesDone || '',
            identificationMark: data.identificationMark || '',
          });
        } else {
          setError('Criminal data not found.');
        }
      } catch {
        setError('Criminal dossier not found.');
      } finally {
        setLoading(false);
      }
    };

    fetchCriminal();
  }, [id, fetchCriminalById]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setActionError('');
    try {
      const updated = await updateCriminal(id, editForm);
      setCriminal(updated);
      setEditOpen(false);
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setActionError('');
    try {
      await deleteCriminal(id);
      navigate('/criminals');
    } catch (err) {
      setActionError(err.response?.data?.message || 'Failed to delete profile. Please try again.');
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  const calculateAge = (dob) => {
    const ageDifMs = Date.now() - new Date(dob).getTime();
    const ageDate = new Date(ageDifMs);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-[480px] rounded-xl" />
          <Skeleton className="h-[480px] rounded-xl lg:col-span-2" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Button asChild variant="outline" size="sm">
          <Link to="/criminals">
            <ArrowLeft className="h-4 w-4" />
            Back to Directory
          </Link>
        </Button>
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      </div>
    );
  }

  if (!criminal) return null;

  const images = criminal.images?.length
    ? criminal.images
    : ['https://placehold.co/600x400/18181b/e4e4e7?text=No+Image'];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon">
            <Link to="/criminals">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{criminal.name}</h1>
              <Badge variant={getStatusBadgeVariant(criminal.status)}>{criminal.status}</Badge>
              <Badge variant={getRiskBadgeVariant(criminal.riskLevel)}>{criminal.riskLevel} Risk</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Dossier ID #{criminal.id ?? criminal._id} · {calculateAge(criminal.dob)} yrs · {criminal.gender}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Pencil className="h-4 w-4" />
                Update Case
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Update Dossier Status</DialogTitle>
                <DialogDescription>
                  Modify investigation status, risk classification, or recorded offenses.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleUpdate} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Case Status</Label>
                    <Select
                      value={editForm.status}
                      onValueChange={(val) => setEditForm((p) => ({ ...p, status: val }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Under Investigation">Under Investigation</SelectItem>
                        <SelectItem value="Wanted">Wanted</SelectItem>
                        <SelectItem value="At Large">At Large</SelectItem>
                        <SelectItem value="Captured">Captured</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Risk Level</Label>
                    <Select
                      value={editForm.riskLevel}
                      onValueChange={(val) => setEditForm((p) => ({ ...p, riskLevel: val }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Low">Low</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="High">High</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-mark">Identification Mark</Label>
                  <Input
                    id="edit-mark"
                    value={editForm.identificationMark}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, identificationMark: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="edit-crimes">Recorded Offenses</Label>
                  <Textarea
                    id="edit-crimes"
                    rows={3}
                    value={editForm.crimesDone}
                    onChange={(e) => setEditForm((p) => ({ ...p, crimesDone: e.target.value }))}
                  />
                </div>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={saving}>
                    {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger asChild>
              <Button variant="destructive">
                <Trash2 className="h-4 w-4" />
                Delete
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete Criminal Dossier</DialogTitle>
                <DialogDescription>
                  Are you sure you want to permanently remove <strong>{criminal.name}</strong> and all
                  associated biometric vectors from the registry? This action cannot be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <Button variant="outline" onClick={() => setDeleteOpen(false)}>
                  Cancel
                </Button>
                <Button variant="destructive" onClick={handleDelete} disabled={deleting}>
                  {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                  Confirm Delete
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {actionError && (
        <Alert variant="destructive">
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="overflow-hidden lg:col-span-1">
          <div className="aspect-square w-full overflow-hidden bg-muted">
            <img
              src={images[selectedImage]}
              alt={criminal.name}
              className="h-full w-full object-cover"
            />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-2 border-t p-3">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`aspect-square overflow-hidden rounded-md border-2 transition ${
                    selectedImage === idx ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`thumb-${idx}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <CardContent className="p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Biometric Vectors</span>
              <Badge variant={criminal.faceDescriptors?.length ? 'success' : 'secondary'}>
                <ScanFace className="mr-1 h-3 w-3" />
                {criminal.faceDescriptors?.length || 0} Descriptor(s)
              </Badge>
            </div>
            <Separator />
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Identification Mark</p>
                  <p className="font-medium">{criminal.identificationMark}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Recorded Offenses</p>
                  <p className="font-medium">{criminal.crimesDone}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Personal &amp; Forensic Metadata
            </CardTitle>
            <CardDescription>Verified civil registry and investigative attributes.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-lg border p-4">
                <Calendar className="mt-0.5 h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Date of Birth</p>
                  <p className="font-medium">{new Date(criminal.dob).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <Heart className="mt-0.5 h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Blood Group</p>
                  <p className="font-medium">{criminal.bloodGroup}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <Users className="mt-0.5 h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Father&apos;s Name</p>
                  <p className="font-medium">{criminal.fatherName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <Users className="mt-0.5 h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Mother&apos;s Name</p>
                  <p className="font-medium">{criminal.motherName}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <Flag className="mt-0.5 h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Nationality</p>
                  <p className="font-medium">{criminal.nationality}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-lg border p-4">
                <Tag className="mt-0.5 h-4 w-4 text-primary" />
                <div>
                  <p className="text-xs text-muted-foreground">Religion</p>
                  <p className="font-medium">{criminal.religion}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CriminalProfile;
