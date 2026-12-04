import React, { useState } from 'react';
import { Loader2, UserCheck } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const CriminalForm = ({ onSubmit, isSubmitting }) => {
  const [formData, setFormData] = useState({
    name: '',
    fatherName: '',
    motherName: '',
    gender: '',
    dob: '',
    bloodGroup: '',
    identificationMark: '',
    nationality: '',
    religion: '',
    crimesDone: '',
    status: 'Under Investigation',
    riskLevel: 'Medium',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Subject Profile &amp; Case Details</CardTitle>
        <CardDescription>
          Enter verified biometric, personal, and offense details for the central registry.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="name">
                Full Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g. Vikram Rathore"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>
                Gender <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.gender}
                onValueChange={(val) => handleSelectChange('gender', val)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">Male</SelectItem>
                  <SelectItem value="Female">Female</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fatherName">
                Father&apos;s Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="fatherName"
                name="fatherName"
                value={formData.fatherName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="motherName">
                Mother&apos;s Name <span className="text-destructive">*</span>
              </Label>
              <Input
                id="motherName"
                name="motherName"
                value={formData.motherName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="dob">
                Date of Birth <span className="text-destructive">*</span>
              </Label>
              <Input
                type="date"
                id="dob"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>
                Blood Group <span className="text-destructive">*</span>
              </Label>
              <Select
                value={formData.bloodGroup}
                onValueChange={(val) => handleSelectChange('bloodGroup', val)}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select blood group" />
                </SelectTrigger>
                <SelectContent>
                  {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                    <SelectItem key={bg} value={bg}>
                      {bg}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nationality">
                Nationality <span className="text-destructive">*</span>
              </Label>
              <Input
                id="nationality"
                name="nationality"
                value={formData.nationality}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="religion">
                Religion <span className="text-destructive">*</span>
              </Label>
              <Input
                id="religion"
                name="religion"
                value={formData.religion}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Case Status</Label>
              <Select
                value={formData.status}
                onValueChange={(val) => handleSelectChange('status', val)}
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
              <Label>Threat / Risk Level</Label>
              <Select
                value={formData.riskLevel}
                onValueChange={(val) => handleSelectChange('riskLevel', val)}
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
            <Label htmlFor="identificationMark">
              Identification Mark <span className="text-destructive">*</span>
            </Label>
            <Input
              id="identificationMark"
              name="identificationMark"
              placeholder="e.g. Scar above left eyebrow, tattoo on forearm"
              value={formData.identificationMark}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="crimesDone">
              Recorded Offenses <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="crimesDone"
              name="crimesDone"
              rows={3}
              placeholder="List offenses separated by commas..."
              value={formData.crimesDone}
              onChange={handleChange}
              required
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" size="lg" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Encrypting &amp; Saving...
                </>
              ) : (
                <>
                  <UserCheck className="h-4 w-4" />
                  Register Criminal Profile
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default CriminalForm;
