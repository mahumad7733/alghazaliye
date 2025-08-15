import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLanguage } from "@/hooks/use-language";
import { t } from "@/lib/i18n";
import { Shield, User, Crown, Building } from "lucide-react";
import type { User as UserType } from "@shared/schema";

export default function UsersManagement() {
  const { language, isRTL } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);

  const { data: users = [], isLoading } = useQuery<UserType[]>({
    queryKey: ["/api/users"],
    retry: false,
  });

  const updateRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: string }) => {
      setLoadingUserId(userId);
      await apiRequest(`/api/users/${userId}/role`, "PUT", { role });
    },
    onSuccess: () => {
      toast({
        title: language === "ar" ? "نجح" : "Success",
        description: language === "ar" ? "تم تحديث صلاحية المستخدم بنجاح" : "User role updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
    },
    onError: () => {
      toast({
        title: language === "ar" ? "خطأ" : "Error",
        description: language === "ar" ? "فشل في تحديث صلاحية المستخدم" : "Failed to update user role",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setLoadingUserId(null);
    },
  });

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "admin":
        return <Crown className="h-4 w-4" />;
      case "company_manager":
        return <Building className="h-4 w-4" />;
      default:
        return <User className="h-4 w-4" />;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin":
        return "destructive";
      case "company_manager":
        return "secondary";
      default:
        return "default";
    }
  };

  const handleRoleChange = (userId: string, newRole: string) => {
    updateRoleMutation.mutate({ userId, role: newRole });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground animate-pulse" />
          <p className="text-muted-foreground">
            {language === "ar" ? "جاري تحميل المستخدمين..." : "Loading users..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${isRTL ? "rtl" : "ltr"}`} dir={isRTL ? "rtl" : "ltr"}>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            {language === "ar" ? "إدارة المستخدمين والصلاحيات" : "Users & Permissions Management"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className={isRTL ? "text-right" : "text-left"}>
                    {language === "ar" ? "المستخدم" : "User"}
                  </TableHead>
                  <TableHead className={isRTL ? "text-right" : "text-left"}>
                    {language === "ar" ? "البريد الإلكتروني" : "Email"}
                  </TableHead>
                  <TableHead className={isRTL ? "text-right" : "text-left"}>
                    {language === "ar" ? "الصلاحية" : "Role"}
                  </TableHead>
                  <TableHead className={isRTL ? "text-right" : "text-left"}>
                    {language === "ar" ? "الحالة" : "Status"}
                  </TableHead>
                  <TableHead className={isRTL ? "text-right" : "text-left"}>
                    {language === "ar" ? "الإجراءات" : "Actions"}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id} data-testid={`user-row-${user.id}`}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                          {user.profileImageUrl ? (
                            <img
                              src={user.profileImageUrl}
                              alt={user.firstName || "User"}
                              className="w-full h-full rounded-full object-cover"
                              data-testid={`user-avatar-${user.id}`}
                            />
                          ) : (
                            <User className="h-4 w-4 text-muted-foreground" />
                          )}
                        </div>
                        <div>
                          <div className="font-medium" data-testid={`user-name-${user.id}`}>
                            {user.firstName} {user.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {language === "ar" ? "انضم" : "Joined"}: {new Date(user.createdAt!).toLocaleDateString(isRTL ? "ar" : "en")}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell data-testid={`user-email-${user.id}`}>
                      {user.email || (language === "ar" ? "غير متوفر" : "N/A")}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={getRoleBadgeVariant(user.role)}
                        className="flex items-center gap-1 w-fit"
                        data-testid={`user-role-${user.id}`}
                      >
                        {getRoleIcon(user.role)}
                        {language === "ar" 
                          ? (user.role === "admin" ? "مدير" : user.role === "company_manager" ? "مدير شركة" : "مستخدم")
                          : (user.role === "admin" ? "Admin" : user.role === "company_manager" ? "Company Manager" : "User")
                        }
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={user.isActive ? "default" : "secondary"}
                        data-testid={`user-status-${user.id}`}
                      >
                        {user.isActive ? (language === "ar" ? "نشط" : "Active") : (language === "ar" ? "غير نشط" : "Inactive")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={user.role}
                        onValueChange={(value) => handleRoleChange(user.id, value)}
                        disabled={loadingUserId === user.id}
                        data-testid={`role-select-${user.id}`}
                      >
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user" data-testid="role-user">
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4" />
                              {language === "ar" ? "مستخدم" : "User"}
                            </div>
                          </SelectItem>
                          <SelectItem value="company_manager" data-testid="role-company-manager">
                            <div className="flex items-center gap-2">
                              <Building className="h-4 w-4" />
                              {language === "ar" ? "مدير شركة" : "Company Manager"}
                            </div>
                          </SelectItem>
                          <SelectItem value="admin" data-testid="role-admin">
                            <div className="flex items-center gap-2">
                              <Crown className="h-4 w-4" />
                              {language === "ar" ? "مدير" : "Admin"}
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {users.length === 0 && (
            <div className="text-center py-8">
              <Shield className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-muted-foreground">
                {t("لا يوجد مستخدمون حاليًا", "No users found")}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            {language === "ar" ? "معلومات الصلاحيات" : "Permissions Information"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4">
            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <User className="h-5 w-5 text-blue-600" />
              <div>
                <div className="font-medium">
                  {language === "ar" ? "مستخدم عادي" : "Regular User"}
                </div>
                <div className="text-sm text-muted-foreground">
                  {language === "ar" ? "يمكنه حجز التذاكر وإدارة حسابه الشخصي" : "Can book tickets and manage personal account"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Building className="h-5 w-5 text-green-600" />
              <div>
                <div className="font-medium">
                  {language === "ar" ? "مدير شركة" : "Company Manager"}
                </div>
                <div className="text-sm text-muted-foreground">
                  {language === "ar" ? "يمكنه إدارة رحلات وحجوزات شركته فقط" : "Can manage trips and bookings for their company only"}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
              <Crown className="h-5 w-5 text-red-600" />
              <div>
                <div className="font-medium">
                  {language === "ar" ? "مدير النظام" : "System Administrator"}
                </div>
                <div className="text-sm text-muted-foreground">
                  {language === "ar" ? "صلاحية كاملة لإدارة جميع أجزاء النظام" : "Full access to manage all parts of the system"}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}