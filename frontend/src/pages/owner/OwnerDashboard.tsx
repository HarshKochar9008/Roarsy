import { useState, useEffect } from 'react';
import api from '../../api/client';
import Layout from '../../components/Layout';
import { Star, User, Mail, MapPin, Calendar } from 'lucide-react';

interface StoreData {
  id: string;
  name: string;
  email: string;
  address: string;
  averageRating: number | null;
  ratingCount: number;
  ratings: { id: string; value: number; user: { id: string; name: string; email: string }; createdAt: string }[];
}

export default function OwnerDashboard() {
  const [stores, setStores] = useState<StoreData[]>([]);

  useEffect(() => {
    api.get('/stores/owner/dashboard').then((r) => setStores(r.data));
  }, []);

  return (
    <Layout>
      {stores.length === 0 && (
        <div className="bg-surface-card rounded-2xl border border-border-subtle p-12 text-center">
          <p className="text-text-muted">No stores found.</p>
        </div>
      )}

      <div className="space-y-6">
        {stores.map((store) => (
          <div key={store.id} className="bg-surface-card rounded-2xl border border-border-subtle overflow-hidden">
            <div className="p-4 sm:p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                <div className="space-y-2 min-w-0">
                  <h3 className="text-lg font-bold text-text-primary truncate">{store.name}</h3>
                  <div className="flex items-center gap-1.5 text-text-secondary text-sm">
                    <Mail size={14} className="text-text-muted shrink-0" />
                    <span className="truncate">{store.email}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-text-secondary text-sm">
                    <MapPin size={14} className="text-text-muted shrink-0" />
                    <span className="truncate">{store.address}</span>
                  </div>
                </div>
                <div className="sm:text-right shrink-0">
                  <div className="flex items-center gap-2">
                    <Star size={24} className="text-accent fill-accent" />
                    <span className="text-3xl font-bold text-accent">
                      {store.averageRating != null ? store.averageRating : '---'}
                    </span>
                  </div>
                  <p className="text-xs text-text-muted mt-1">{store.ratingCount} reviews</p>
                </div>
              </div>
            </div>

            {store.ratings.length > 0 ? (
              <div className="border-t border-border-subtle overflow-x-auto">
                <table className="min-w-full">
                  <thead>
                    <tr className="border-b border-border-subtle">
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">User</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider hidden sm:table-cell">Email</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Rating</th>
                      <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {store.ratings.map((r) => (
                      <tr key={r.id} className="border-b border-border-subtle last:border-b-0 hover:bg-surface-hover transition">
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-sm text-text-primary font-medium">
                          <span className="flex items-center gap-2">
                            <User size={14} className="text-text-muted shrink-0" /> <span className="truncate">{r.user.name}</span>
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-sm text-text-secondary hidden sm:table-cell">{r.user.email}</td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-sm">
                          <span className="flex items-center gap-1.5 text-accent font-bold">
                            <Star size={14} className="fill-accent" /> {r.value}/5
                          </span>
                        </td>
                        <td className="px-4 sm:px-6 py-3 sm:py-4 text-sm text-text-secondary">
                          <span className="flex items-center gap-1.5">
                            <Calendar size={14} className="text-text-muted shrink-0" />
                            {new Date(r.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="border-t border-border-subtle px-6 py-8 text-center">
                <p className="text-text-muted text-sm">No ratings yet</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
}
