import React from 'react';
import { User, FileText, ArrowRight, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const getRiskBadgeVariant = (riskLevel) => {
  switch ((riskLevel || '').toLowerCase()) {
    case 'high':
      return 'destructive';
    case 'medium':
      return 'warning';
    default:
      return 'secondary';
  }
};

export const getStatusBadgeVariant = (status) => {
  switch ((status || '').toLowerCase()) {
    case 'wanted':
      return 'destructive';
    case 'at large':
      return 'warning';
    case 'captured':
      return 'success';
    default:
      return 'outline';
  }
};

const CriminalCard = ({ criminal, confidence }) => {
  const criminalId = criminal.id ?? criminal._id;
  const { name, gender, crimesDone, dob, images, riskLevel, status, nationality } = criminal;

  const calculateAge = (dateOfBirth) => {
    if (!dateOfBirth) return 'N/A';
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  return (
    <Card className="group overflow-hidden transition-all duration-200 hover:border-primary/50 hover:shadow-md flex flex-col">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        <img
          src={images?.[0] || 'https://placehold.co/600x400/18181b/e4e4e7?text=No+Image'}
          alt={`Subject: ${name}`}
          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2.5 bg-gradient-to-b from-black/70 via-black/30 to-transparent">
          {riskLevel && (
            <Badge variant={getRiskBadgeVariant(riskLevel)} className="backdrop-blur-sm">
              {riskLevel} Risk
            </Badge>
          )}
          {confidence !== undefined && confidence !== null && (
            <Badge variant="default" className="ml-auto shadow">
              {confidence}% Match
            </Badge>
          )}
        </div>
      </div>

      <CardContent className="flex-1 p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight tracking-tight text-base line-clamp-1">
            {name}
          </h3>
          {status && (
            <Badge variant={getStatusBadgeVariant(status)} className="shrink-0 text-[11px]">
              {status}
            </Badge>
          )}
        </div>

        <div className="space-y-1.5 text-xs text-muted-foreground">
          {dob && (
            <div className="flex items-center gap-2">
              <User className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span>
                {calculateAge(dob)} yrs · {gender}
              </span>
            </div>
          )}
          {nationality && (
            <div className="flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="truncate">{nationality}</span>
            </div>
          )}
          <div className="flex items-start gap-2">
            <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
            <span className="line-clamp-2">{crimesDone}</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="border-t px-4 py-3 bg-muted/20">
        <Button asChild variant="ghost" size="sm" className="ml-auto h-7 px-2 text-xs">
          <Link to={`/profile/${criminalId}`}>
            View Dossier
            <ArrowRight className="ml-1 h-3.5 w-3.5" />
          </Link>
        </Button>
      </CardFooter>
    </Card>
  );
};

export default CriminalCard;
