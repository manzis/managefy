'use client';
import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '../../../../../components/toast/ToastContext'; // Adjust path based on your setup

export default function CreateUserForm({ onClose }) {
    const [uploadedImage, setUploadedImage] = useState(null);
    const { showToast } = useToast();

    // Fetched Organization Data
    const [departmentsList, setDepartmentsList] = useState([]);
    const [positionsList, setPositionsList] = useState([]);

    useEffect(() => {
        const fetchOrgData = async () => {
            try {
                const [deptRes, posRes] = await Promise.all([
                    fetch('/api/organization/departments'),
                    fetch('/api/organization/positions')
                ]);
                if (deptRes.ok) setDepartmentsList(await deptRes.json());
                if (posRes.ok) setPositionsList(await posRes.json());
            } catch (error) {
                console.error("Failed to load organization data:", error);
            }
        };
        fetchOrgData();
    }, []);

    const fileInputRef = useRef(null);
    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        console.log("Uploaded file:", file); // 👈 DEBUG LOG
        if (file && file.type.startsWith("image/")) {
            const imageUrl = URL.createObjectURL(file);
            setUploadedImage(imageUrl);
        }
    };

    const [isEditing, setIsEditing] = useState(false);
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
  
    const toggleShowPassword = () => setShowPassword((prev) => !prev);


    const roleRef = useRef(null);
    const deptRef = useRef(null);

    // Close dropdowns when clicked outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (roleRef.current && !roleRef.current.contains(event.target)) {
                setRoleDropdownOpen(false);
            }
            if (deptRef.current && !deptRef.current.contains(event.target)) {
                setDepartmentDropdownOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);


    const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
    const [departmentDropdownOpen, setDepartmentDropdownOpen] = useState(false);
    const [selectedRole, setSelectedRole] = useState('Assign a Role');
    const [selectedDepartment, setSelectedDepartment] = useState('Select Department');

    const handleRoleSelect = (role) => {
        setSelectedRole(role);
        setRoleDropdownOpen(false);
    };

    const handleDepartmentSelect = (dept) => {
        setSelectedDepartment(dept.name);
        setFormData({ ...formData, department: dept.name, department_id: dept.id });
        setDepartmentDropdownOpen(false);
    };

    const [formData, setFormData] = useState({
        name: "",
        idNo: "",
        email: "",
        department: "",
        department_id: "",
        role: "",
        position: "",
        position_id: "",
        phone: "",
        date: "",
        password: "",
    });

    const today = new Date().toISOString().split('T')[0];
    const [errors, setErrors] = useState({});

    const validate = async () => {
        const newErrors = {};
    
        if (!formData.name.trim()) {
            newErrors.name = "Name is required";
        } else if (!/^[a-zA-Z\s]+$/.test(formData.name)) {
            newErrors.name = "Name must contain only letters";
        }
    
        if (!formData.idNo.trim()) {
            newErrors.idNo = "ID Number is required";
        } else if (!/^[a-zA-Z0-9]+$/.test(formData.idNo)) {
            newErrors.idNo = "ID must be alphanumeric";
        }
    
      
    if (!formData.email.trim()) {
        newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Email is invalid";
    } else {
        // 🔍 Check if email already exists
        try {
            const res = await fetch("/api/users/check_email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: formData.email }),
            });

            const data = await res.json();
            if (data.exists) {
                newErrors.email = "This email is already exists";
            }
        } catch (err) {
            console.error("Email check failed:", err);
            newErrors.email = "Failed to verify email";
        }
    }

    
        if (selectedRole === "Assign a Role") {
            newErrors.role = "Role is required";
        }
    
        if (selectedDepartment === "Select Department") {
            newErrors.department = "Department is required";
        }
    
        if (!formData.position_id) {
            newErrors.position = "Position is required";
        }
    
        if (!formData.phone || !formData.phone.trim()) {
            newErrors.phone = "Phone number is required";
        } else if (!/^\d{10}$/.test(formData.phone)) {
            newErrors.phone = "Phone number must be exactly 10 digits";
        }

        // ✅ Password validation
        if (!formData.password || !formData.password.trim()) {
            newErrors.password = "Password is required";
        } else if (formData.password.length < 8) {
            newErrors.password = "Password must be at least 8 characters";
        } else if (!/[A-Z]/.test(formData.password)) {
            newErrors.password = "Password must include at least one uppercase letter";
        } else if (!/[a-z]/.test(formData.password)) {
            newErrors.password = "Password must include at least one lowercase letter";
        } else if (!/[0-9]/.test(formData.password)) {
            newErrors.password = "Password must include at least one number";
        } else if (!/[!@#$%^&*]/.test(formData.password)) {
            newErrors.password = "Password must include at least one special character (!@#$%^&*)";
        }
    
        console.log("Validation Errors:", newErrors); // 👈 DEBUG LOG
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    

    const handleSubmit = async () => {
        const isValid = await validate();
        if (!isValid) return;

        console.log("name", formData.name);
        console.log("idNo", formData.idNo);
        console.log("email", formData.email);
        console.log("position", formData.position);
        console.log("role", selectedRole);
        console.log("department", selectedDepartment);
        console.log("phone", formData.phone);
        console.log("date", formData.date);
        console.log("password", formData.password);
        console.log("Address", formData.address);

        const data = new FormData();
        data.append("name", formData.name);
        data.append("idNo", formData.idNo);
        data.append("email", formData.email);
        data.append("position", formData.position); // legacy
        if (formData.position_id) data.append("position_id", formData.position_id);
        data.append("address", formData.address);
        data.append("role", selectedRole);
        data.append("department", formData.department); // legacy
        if (formData.department_id) data.append("department_id", formData.department_id);
        data.append("phone", `+977 ${formData.phone}`);
        data.append("date", formData.date);
        data.append("password", formData.password);

        if (fileInputRef.current?.files[0]) {
            data.append("avatar", fileInputRef.current.files[0]);
        }

        try {
            const res = await fetch("/api/users/create_users", {
                method: "POST",
                body: data,
            });

            if (res.ok) {
                showToast?.('Success', 'User created successfully', 'success');
                onClose();
            } else {
                showToast?.('Error', 'Failed to create user ', 'error');
                alert("Failed to create user");
            }
        } catch (err) {
            console.error(err);
            alert("Error submitting form");
        }
    };


    return (
        <div className="fixed inset-0 z-[1000] flex justify-end">
            {/* Global Dark Overlay */}
            <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
                onClick={onClose}
            />

            {/* Sliding Panel */}
            <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                className="relative z-10 flex h-full w-[450px] flex-col bg-white shadow-2xl"
            >
                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-[#1c1c1c]/10 px-6 py-5">
                    <span className="text-[18px] font-semibold tracking-tight text-[#1c1c1c]">Create User</span>
                    <button onClick={onClose} className="flex h-8 w-8 items-center justify-center rounded-[6px] text-[#1c1c1c]/50 transition-colors hover:bg-[#f4f4f4] hover:text-[#1c1c1c]">
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                {/* Body / Scrollable Content */}
                <div className="flex-1 overflow-y-auto px-6 py-6">
                    {/* Upload Photo */}
                    <div className="mb-8 flex flex-col items-center">
                        <div 
                            className="relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-[#1c1c1c]/20 bg-[#fbfbfb] transition-colors hover:bg-[#f4f4f4]"
                            onClick={() => fileInputRef.current?.click()}
                        >
                            {uploadedImage ? (
                                <img src={uploadedImage} alt="Profile" className="h-full w-full object-cover" />
                            ) : (
                                <div className="flex flex-col items-center justify-center gap-1 text-[#1c1c1c]/50">
                                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
                                </div>
                            )}
                            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleImageUpload} className="hidden" />
                        </div>
                        {!uploadedImage && <span className="mt-2 text-[12px] font-medium text-[#1c1c1c]/50">Upload photo</span>}
                    </div>

                    <div className="flex flex-col gap-5">
                        
                        {/* ID Number */}
                        <div>
                            <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">ID Number</label>
                            <input
                                type="text"
                                placeholder="Id no"
                                className={`active-input h-9 w-full px-3 text-[13px] text-[#1c1c1c] outline-none ${errors.idNo ? 'border-red-500' : ''}`}
                                value={formData.idNo}
                                onChange={(e) => setFormData({ ...formData, idNo: e.target.value })}
                            />
                            {errors.idNo && <p className="mt-1 text-[11px] text-red-500">{errors.idNo}</p>}
                        </div>

                        {/* Name */}
                        <div>
                            <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">Employee Name</label>
                            <input
                                type="text"
                                placeholder="Name"
                                className={`active-input h-9 w-full px-3 text-[13px] text-[#1c1c1c] outline-none ${errors.name ? 'border-red-500' : ''}`}
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                            {errors.name && <p className="mt-1 text-[11px] text-red-500">{errors.name}</p>}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">
                                Email <span className="font-normal text-[#1c1c1c]/40">(used for login)</span>
                            </label>
                            <input
                                type="text"
                                placeholder="Email"
                                className={`active-input h-9 w-full px-3 text-[13px] text-[#1c1c1c] outline-none ${errors.email ? 'border-red-500' : ''}`}
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                            {errors.email && <p className="mt-1 text-[11px] text-red-500">{errors.email}</p>}
                        </div>

                        {/* Role & Position Row */}
                        <div className="flex gap-4">
                            {/* Role Dropdown */}
                            <div className="flex-1 relative" ref={roleRef}>
                                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">Role</label>
                                <button 
                                    onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                                    className={`flex h-9 w-full items-center justify-between rounded-[6px] border ${errors.role ? 'border-red-500' : 'border-[#1c1c1c]/10'} bg-transparent px-3 text-[13px] text-[#1c1c1c] outline-none transition-colors hover:bg-[#fbfbfb]`}
                                >
                                    <span>{selectedRole}</span>
                                    <svg className="h-4 w-4 text-[#1c1c1c]/50" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 9l-7 7-7-7" /></svg>
                                </button>
                                {roleDropdownOpen && (
                                    <div className="absolute left-0 top-full z-10 mt-1 w-full rounded-[6px] border border-[#1c1c1c]/10 bg-white py-1 shadow-lg">
                                        <button className="w-full px-3 py-1.5 text-left text-[13px] hover:bg-[#f4f4f4]" onClick={() => handleRoleSelect('Employee')}>Employee</button>
                                        <button className="w-full px-3 py-1.5 text-left text-[13px] hover:bg-[#f4f4f4]" onClick={() => handleRoleSelect('Admin')}>Admin</button>
                                    </div>
                                )}
                                {errors.role && <p className="mt-1 text-[11px] text-red-500">{errors.role}</p>}
                            </div>

                            {/* Position Dropdown */}
                            <div className="flex-1 relative">
                                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">Job title/Position</label>
                                <select
                                    className={`active-input h-9 w-full px-3 text-[13px] text-[#1c1c1c] bg-transparent rounded-[6px] border ${errors.position ? 'border-red-500' : 'border-[#1c1c1c]/10'} outline-none`}
                                    value={formData.position_id}
                                    onChange={(e) => {
                                        const selectedId = e.target.value;
                                        const selectedPos = positionsList.find(p => p.id.toString() === selectedId);
                                        
                                        if (selectedPos && selectedPos.department_id) {
                                            const dept = departmentsList.find(d => d.id === selectedPos.department_id);
                                            if (dept) {
                                                setSelectedDepartment(dept.name);
                                                setFormData({ 
                                                    ...formData, 
                                                    position_id: selectedId,
                                                    position: selectedPos.name,
                                                    department_id: dept.id,
                                                    department: dept.name
                                                });
                                            }
                                        } else {
                                            setSelectedDepartment('Select Department');
                                            setFormData({ 
                                                ...formData, 
                                                position_id: selectedId,
                                                position: selectedPos ? selectedPos.name : "",
                                                department_id: "",
                                                department: ""
                                            });
                                        }
                                    }}
                                >
                                    <option value="" disabled>Select Position</option>
                                    {positionsList.map(p => (
                                        <option key={p.id} value={p.id}>{p.name}</option>
                                    ))}
                                </select>
                                {errors.position && <p className="mt-1 text-[11px] text-red-500">{errors.position}</p>}
                            </div>
                        </div>

                        {/* Department (Auto-filled) */}
                        <div>
                            <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">Department</label>
                            <div 
                                className={`flex h-9 w-full items-center rounded-[6px] border ${errors.department ? 'border-red-500' : 'border-[#1c1c1c]/10'} bg-[#fbfbfb] px-3 text-[13px] text-[#1c1c1c]/50`}
                            >
                                {selectedDepartment === 'Select Department' ? 'Auto-selected by Position' : selectedDepartment}
                            </div>
                            {errors.department && <p className="mt-1 text-[11px] text-red-500">{errors.department}</p>}
                        </div>

                        {/* Password */}
                        <div>
                            <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">Login Password</label>
                            {!isEditing ? (
                                <button 
                                    onClick={() => setIsEditing(true)}
                                    className="flex h-9 w-full items-center justify-center gap-2 rounded-[6px] border border-dashed border-[#1c1c1c]/20 bg-transparent px-3 text-[13px] text-[#1c1c1c]/70 transition-colors hover:border-[#1c1c1c]/40 hover:bg-[#fbfbfb]"
                                >
                                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                                    Create Login Password
                                </button>
                            ) : (
                                <div className="relative">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Enter secure password"
                                        className={`active-input h-9 w-full pl-3 pr-10 text-[13px] text-[#1c1c1c] outline-none ${errors.password ? 'border-red-500' : ''}`}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    />
                                    <button 
                                        onClick={toggleShowPassword} 
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#1c1c1c]/40 hover:text-[#1c1c1c]/70"
                                    >
                                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            {showPassword ? (
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                            ) : (
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                            )}
                                        </svg>
                                    </button>
                                </div>
                            )}
                            {errors.password && <p className="mt-1 text-[11px] text-red-500">{errors.password}</p>}
                        </div>

                        {/* Address */}
                        <div>
                            <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">Address</label>
                            <input
                                type="text"
                                placeholder="Address"
                                className={`active-input h-9 w-full px-3 text-[13px] text-[#1c1c1c] outline-none`}
                                value={formData.address || ''}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            />
                        </div>

                        {/* Phone & Date Row */}
                        <div className="flex gap-4">
                            {/* Phone */}
                            <div className="flex-1">
                                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">Phone no</label>
                                <div className={`active-input flex h-9 w-full items-center overflow-hidden rounded-[6px] border ${errors.phone ? 'border-red-500' : 'border-[#1c1c1c]/10'}`}>
                                    <div className="flex h-full items-center border-r border-[#1c1c1c]/10 bg-[#fbfbfb] px-3 text-[13px] text-[#1c1c1c]/50">+977</div>
                                    <input
                                        type="number"
                                        placeholder="10 digit number"
                                        className="h-full flex-1 bg-transparent px-3 text-[13px] text-[#1c1c1c] outline-none"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                                {errors.phone && <p className="mt-1 text-[11px] text-red-500">{errors.phone}</p>}
                            </div>

                            {/* Date */}
                            <div className="flex-1">
                                <label className="mb-1.5 block text-[13px] font-medium text-[#1c1c1c]/70">Registered Date</label>
                                <input
                                    type="date"
                                    className="active-input h-9 w-full px-3 text-[13px] text-[#1c1c1c] outline-none"
                                    value={formData.date}
                                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                />
                            </div>
                        </div>

                    </div>
                </div>

                {/* Footer / Actions */}
                <div className="flex shrink-0 items-center justify-end gap-3 border-t border-[#1c1c1c]/10 bg-[#fbfbfb] px-6 py-4">
                    <button 
                        onClick={onClose}
                        className="flex h-9 items-center justify-center rounded-[6px] bg-transparent px-4 text-[13px] font-medium text-[#1c1c1c]/70 transition-colors hover:bg-[#1c1c1c]/5 hover:text-[#1c1c1c]"
                    >
                        Cancel
                    </button>
                    <button 
                        onClick={handleSubmit}
                        className="flex h-9 items-center justify-center rounded-[6px] bg-[#1c1c1c] px-6 text-[13px] font-medium text-white transition-colors hover:bg-black/80"
                    >
                        Create User
                    </button>
                </div>
            </motion.div>
        </div>
    );
}
