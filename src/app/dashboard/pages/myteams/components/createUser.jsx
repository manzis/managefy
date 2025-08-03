'use client';
import styles from './create.module.css';
import { useState, useRef, useEffect } from 'react';
import { useToast } from '../../../../../components/toast/ToastContext'; // Adjust path based on your setup


export default function CreateUserForm({ onClose }) {
    const [uploadedImage, setUploadedImage] = useState(null);
    const { showToast } = useToast();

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
        setSelectedDepartment(dept);
        setDepartmentDropdownOpen(false);
    };

    const [formData, setFormData] = useState({
        name: "",
        idNo: "",
        email: "",
        department: "",
        role: "",
        position: "",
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
    
        if (!formData.position.trim()) {
            newErrors.position = "Position is required";
        }
    
        // ✅ Password validation
        if (!formData.password || !formData.password.trim()) {
            newErrors.password = "Password is required";
        } else if (formData.password.length < 6) {
            newErrors.password = "Password must be at least 6 characters";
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
        data.append("position", formData.position);
        data.append("address", formData.address);
        data.append("role", selectedRole);
        data.append("department", selectedDepartment);
        data.append("phone", formData.phone);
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

        <div className={styles["frame-bb"]}>
            <div className={styles["frame-bc"]}>
                <span className={styles["create-user"]}>Create User</span>
                <div className={styles["x"]} onClick={onClose}>
                    <div className={styles["x-bd"]}></div>
                </div>
            </div>

            <div className={styles["frame-be"]}>
                <div className={styles["frame-bf"]}>
                    <div
                        className={styles["frame-c0"]}
                        onClick={() => fileInputRef.current?.click()}
                        style={{ cursor: 'pointer' }}
                    >
                        {uploadedImage ? (
                            <img src={uploadedImage} alt="Profile" className={styles['upload-preview']} />
                        ) : (
                            <>
                                <img src="/icons/upload.svg" className={styles['upload-icon']} />
                                <span className={styles['upload-text']}>Upload photo</span>
                            </>
                        )}
                        <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            onChange={handleImageUpload}
                            style={{ display: 'none' }}
                        />
                    </div>


                    <div className={styles["frame-c1"]}>
                        <div className={styles["button-c2"]}>
                            <div className={styles["identification-card"]}></div>
                            <div className={styles["text-c3"]}>
                                <input
                                    type="text"
                                    placeholder="Id no"
                                    className={`${styles["text-d2"]} ${errors.idNo ? styles["error"] : ""}`}
                                    value={formData.idNo}
                                    onChange={(e) => setFormData({ ...formData, idNo: e.target.value })}
                                />

                            </div>
                            {errors.idNo && <span className={styles["error-text"]}>{errors.idNo}</span>}
                        </div>



                        {/* 👇 Role Dropdown Section (updated text + onClick) */}
                        <div className={styles["dropdown-wrapper"]} ref={roleRef}>
                            <div className={styles["button-c4"]} onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}>
                                <div className={styles["bag-simple"]}></div>
                                <div className={styles["text-c5"]}>
                                    <span className={styles["text-assign-role"]}>{selectedRole}</span>
                                </div>
                                <div className={styles["icon-set-c6"]}>
                                    <div className={styles["arrow-line-down"]}></div>
                                </div>
                            </div>
                            {errors.role && <span className={styles["error-text"]}>{errors.role}</span>}
                            {roleDropdownOpen && (
                                <div className={styles["dropdown-menu"]}>
                                    <div className={styles["dropdown-item"]} onClick={() => handleRoleSelect('Employee')}>Employee</div>
                                    <div className={styles["dropdown-item"]} onClick={() => handleRoleSelect('Admin')}>Admin</div>
                                </div>
                            )}
                        </div>

                        <div className={styles["button-c7"]} onClick={() => !isEditing && setIsEditing(true)}>
      <div className={styles["icon-set-c8"]}>
        <img src="/icons/lock.svg" alt="lock" className={styles["four-leaf-clover"]} />
      </div>

      <div className={styles["text-c9"]}>
        {isEditing ? (
          <div style={{ display: "flex", alignItems: "center" }}>
           <input
  type={showPassword ? "text" : "password"}
  placeholder="Enter password"
  className={`${styles["text-d2"]} ${errors.password ? styles["error"] : ""}`}
  value={formData.password}
  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
/>

            <img className={styles['icon-eye']}
              src={showPassword ? "/icons/eye-open.svg" : "/icons/eye-close.svg"}
              alt="toggle visibility"
              onClick={(e) => {
                e.stopPropagation(); // prevent triggering parent click
                toggleShowPassword();
              }}
              style={{ cursor: "pointer", marginLeft: "8px" }}
            />
          </div>
        ) : (
          <span className={styles["text-create-login-id-pass"]}>
            Create Login ID/Pass
          </span>
        )}
      </div>
      
    </div>
    {errors.password && <span className={styles["error-text"]}>{errors.password}</span>}


                    </div>
                </div>

                <div className={styles["frame-ca"]}>

                    <div className={`${styles["input"]} ${styles["dropdown-wrapper"]}`} ref={deptRef} onClick={() => setDepartmentDropdownOpen(!departmentDropdownOpen)}>
                        <div className={styles["text-cb"]}>
                            <span className={styles["text-select-department"]}>Select Department</span>
                        </div>
                        <div className={styles["frame-cc"]} >
                            <div className={styles["text-cd"]}>
                                <span className={styles["text-ce"]}>{selectedDepartment}</span>
                            </div>
                            <div className={styles["caret-down"]}></div>
                        </div>
                        {departmentDropdownOpen && (
                            <div className={styles["dropdown-menu-select"]}>
                                <div className={styles["dropdown-item"]} onClick={() => handleDepartmentSelect('Design')}>Design</div>
                                <div className={styles["dropdown-item"]} onClick={() => handleDepartmentSelect('Development')}>Development</div>
                                <div className={styles["dropdown-item"]} onClick={() => handleDepartmentSelect('UI UX')}>UI/UX</div>
                                <div className={styles["dropdown-item"]} onClick={() => handleDepartmentSelect('Human Resource')}>Human Resource</div>
                                <div className={styles["dropdown-item"]} onClick={() => handleDepartmentSelect('Management')}>Management</div>
                            </div>
                        )}
                    </div>
                    {errors.department && <span className={styles["error-text"]}>{errors.department}</span>}

                    <div className={styles["input"]}>
                        <div className={styles["text-d0"]}>
                            <span className={styles["text-employee-name"]}>Employee Name </span>
                        </div>
                        <div className={styles["text-d1"]}>
                            <input type="text" placeholder='Name' value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={`${styles["text-d2"]} ${errors.name ? styles["error"] : ""}`} />
                        </div>
                    </div>
                    {errors.name && <span className={styles["error-text"]}>{errors.name}</span>}


                    <div className={styles["input"]}>
                        <div className={styles["text-d4"]}>
                            <span className={styles["text-email-d5"]}>Email</span><span className={styles["text-email-mark"]}>(this will be used as login email)</span>
                        </div>
                        <div className={styles["text-d6"]}>
                            <input
                                type="text"
                                placeholder="Email"
                                className={`${styles["text-d2"]} ${errors.email ? styles["error"] : ""}`}
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />

                        </div>
                    </div>

                    {errors.email && <span className={styles["error-text"]}>{errors.email}</span>}

                    <div className={styles["input"]}>
                        <div className={styles["text-d4"]}>
                            <span className={styles["text-email-d5"]}>Job title/Position</span>
                        </div>
                        <div className={styles["text-d6"]}>
                            <input
                                type="text"
                                placeholder="e.g. UI/UX, Developer"
                                value={formData.position}
                                onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                                className={styles["text-d2"]}
                            />
                        </div>
                    </div>

                    {errors.position && <span className={styles["error-text"]}>{errors.position}</span>}

                    <div className={styles["input"]}>
                        <div className={styles["text-d9"]}>
                            <span className={styles["text-address"]}>Address</span>
                        </div>
                        <div className={styles["text-da"]}>
                            <input type="text" placeholder='Address' value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })} className={styles['text-d2']} />
                        </div>
                    </div>

                    <div className={styles["input"]}>
                        <div className={styles["text-eb"]}>
                            <span className={styles["text-email-ec"]}>Phone no</span>
                        </div>
                        <div className={styles["text-ed"]}>
                            <span className={styles['text-d2']}>+977</span>
                            <input
                                type="number"
                                placeholder="Phone Number"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className={styles['text-d2']}
                            />
                        </div>
                    </div>

                    <div className={styles["input"]}>
                        <div className={styles["text-e6"]}>
                            <span className={styles["text-registered-date-e7"]}>Registered Date</span>
                        </div>
                        <div className={styles["text-e8"]}>

                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className={styles['text-d2']}
                            />

                        </div>
                    </div>
                </div>
            </div>

            <div className={styles["frame-ef"]}>
                <div className={styles["frame-f0"]}>
                    <button className={styles["button-f1"]} onClick={handleSubmit} >
                        <div className={styles["text-f2"]}>
                            <span className={styles["text-create"]}>Create</span>
                        </div>
                    </button>

                    <div className={styles["button-f3"]} onClick={onClose}>
                        <div className={styles["text-f4"]}>
                            <span className={styles["text-cancel"]} >Cancel</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
