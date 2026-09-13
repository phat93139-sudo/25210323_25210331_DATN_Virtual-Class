class AuthService:
    def login(self, username, password):
        # Mẫu xác thực giả định (Mock Data)
        if username == "admin" and password == "admin":
            return {"username": "admin", "name": "Cán Bộ Giáo Vụ", "role": "Admin"}
        return None